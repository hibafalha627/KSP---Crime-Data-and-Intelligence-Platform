import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';
process.env.MINIO_ENDPOINT = 'http://minio:9000';
process.env.MINIO_ACCESS_KEY = 'minio';
process.env.MINIO_SECRET_KEY = 'minio';
process.env.NEO4J_URI = 'bolt://neo4j:7687';
process.env.NEO4J_USERNAME = 'neo4j';
process.env.NEO4J_PASSWORD = 'neo4j';

const prismaMock = {
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
  role: {
    findUnique: vi.fn(),
  },
  caseRecord: {
    findMany: vi.fn(),
    count: vi.fn(),
    findUnique: vi.fn(),
  },
  person: {
    count: vi.fn(),
  },
  vehicle: {
    count: vi.fn(),
  },
  crimeCategory: {
    findMany: vi.fn(),
  },
  location: {
    groupBy: vi.fn(),
  },
  networkNode: {
    count: vi.fn(),
  },
  networkEdge: {
    count: vi.fn(),
  },
};

const bcryptMock = {
  compare: vi.fn(),
  hash: vi.fn(),
};

const jwtMock = {
  sign: vi.fn(),
};

const graphSessionMock = {
  run: vi.fn(),
  close: vi.fn(),
  writeTransaction: vi.fn(),
};

vi.mock('bcryptjs', () => ({
  default: bcryptMock,
}));

vi.mock('jsonwebtoken', () => ({
  default: jwtMock,
}));

vi.mock('../src/prisma/client', () => ({
  default: prismaMock,
}));

vi.mock('../src/middleware/auth', () => ({
  authenticate: (req: any, res: any, next: any) => {
    req.user = {
      id: 'user-1',
      username: 'admin',
      email: 'admin@ksp.local',
      role: 'Admin',
    };
    next();
  },
  authorize: () => (_req: any, _res: any, next: any) => next(),
}));

vi.mock('../src/services/neo4jClient', () => ({
  getNeo4jSession: () => graphSessionMock,
}));

const loadApp = async () => {
  const { createApp } = await import('../src/app');
  return createApp();
};

describe('API routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns health status', async () => {
    const app = await loadApp();

    const response = await request(app).get('/api/health').expect(200);

    expect(response.body).toEqual({ status: 'ok', environment: 'test' });
  });

  it('logs in a seeded user', async () => {
    const app = await loadApp();

    prismaMock.user.findUnique.mockResolvedValue({
      id: 'user-1',
      username: 'admin',
      fullName: 'KSP System Administrator',
      passwordHash: 'hashed-password',
      role: { name: 'Admin' },
    });
    bcryptMock.compare.mockResolvedValue(true);
    jwtMock.sign.mockReturnValue('signed-token');

    const response = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'Admin@1234' })
      .expect(200);

    expect(response.body).toEqual({
      token: 'signed-token',
      user: {
        id: 'user-1',
        username: 'admin',
        fullName: 'KSP System Administrator',
        role: 'Admin',
      },
    });
  });

  it('registers a new user', async () => {
    const app = await loadApp();

    prismaMock.role.findUnique.mockResolvedValue({ id: 'role-1', name: 'Inspector' });
    prismaMock.user.create.mockResolvedValue({
      id: 'user-2',
      username: 'officer1',
      fullName: 'Officer One',
    });
    bcryptMock.hash.mockResolvedValue('hashed-password');

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'officer1',
        email: 'officer1@ksp.local',
        password: 'Secret123!',
        fullName: 'Officer One',
        roleName: 'Inspector',
      })
      .expect(201);

    expect(response.body).toEqual({
      id: 'user-2',
      username: 'officer1',
      fullName: 'Officer One',
      role: 'Inspector',
    });
  });

  it('returns search results for cases', async () => {
    const app = await loadApp();

    prismaMock.caseRecord.findMany.mockResolvedValue([
      {
        id: 'case-1',
        title: 'Whitefield Vehicle Theft',
        description: 'A stolen motorcycle recovered from a warehouse near Whitefield.',
        status: 'INVESTIGATION',
        priority: 'HIGH',
        crimeCategory: { name: 'Theft' },
      },
    ]);

    const response = await request(app).get('/api/users/search-cases?q=Whitefield').expect(200);

    expect(response.body.results).toHaveLength(1);
    expect(response.body.results[0]).toMatchObject({
      id: 'case-1',
      title: 'Whitefield Vehicle Theft',
      crimeCategory: 'Theft',
    });
  });

  it('returns analytics summary', async () => {
    const app = await loadApp();

    prismaMock.caseRecord.count
      .mockResolvedValueOnce(9)
      .mockResolvedValueOnce(4);
    prismaMock.person.count.mockResolvedValue(12);
    prismaMock.vehicle.count.mockResolvedValue(5);
    prismaMock.crimeCategory.findMany.mockResolvedValue([
      { name: 'Theft', cases: [{ id: 'case-1' }, { id: 'case-2' }] },
      { name: 'Assault', cases: [{ id: 'case-3' }] },
    ]);

    const response = await request(app).get('/api/analytics/summary').expect(200);

    expect(response.body).toEqual({
      totalCases: 9,
      activeInvestigations: 4,
      totalPersons: 12,
      totalVehicles: 5,
      crimeCategories: [
        { category: 'Theft', cases: 2 },
        { category: 'Assault', cases: 1 },
      ],
    });
  });

  it('returns graph nodes', async () => {
    const app = await loadApp();

    graphSessionMock.run.mockResolvedValue({
      records: [
        {
          get: (key: string) => {
            if (key !== 'n') return undefined;
            return {
              identity: { toString: () => 'node-1' },
              labels: ['Case'],
              properties: { title: 'Whitefield Vehicle Theft' },
            };
          },
        },
      ],
    });

    const response = await request(app).get('/api/graph/nodes').expect(200);

    expect(response.body.nodes).toHaveLength(1);
    expect(response.body.nodes[0]).toMatchObject({
      id: 'node-1',
      labels: ['Case'],
      properties: { title: 'Whitefield Vehicle Theft' },
    });
  });
});
