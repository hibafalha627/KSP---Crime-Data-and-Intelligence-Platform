import bcrypt from 'bcryptjs';
import neo4j from 'neo4j-driver';
import prisma from '../src/prisma/client';

const neo4jUri = process.env.NEO4J_URI || 'bolt://localhost:7687';
const neo4jUser = process.env.NEO4J_USERNAME || 'neo4j';
const neo4jPassword = process.env.NEO4J_PASSWORD || 'neo4j';

async function seedNeo4j(cases: Array<any>) {
  const driver = neo4j.driver(neo4jUri, neo4j.auth.basic(neo4jUser, neo4jPassword), {
    disableLosslessIntegers: true,
  });
  const session = driver.session();

  try {
    await session.writeTransaction((tx) => tx.run('MATCH (n) DETACH DELETE n'));

    for (const caseItem of cases) {
      const params = {
        caseId: caseItem.id,
        title: caseItem.title,
        status: caseItem.status,
        priority: caseItem.priority,
      };

      const personData = caseItem.persons.map((person: any, index: number) => ({
        name: `${person.firstName} ${person.lastName || ''}`.trim(),
        alias: person.alias,
        idx: index,
      }));

      const vehicleData = caseItem.vehicles.map((vehicle: any, index: number) => ({
        registration: vehicle.registration,
        model: vehicle.model,
        color: vehicle.color,
        idx: index,
      }));

      const locationData = caseItem.locations.map((location: any, index: number) => ({
        name: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
        idx: index,
      }));

      await session.writeTransaction(async (tx) => {
        await tx.run(
          `
          MERGE (c:Case {caseId: $caseId, title: $title, status: $status, priority: $priority})
          WITH c
          UNWIND $persons AS person
            MERGE (p:Person {name: person.name, alias: person.alias})
            MERGE (p)-[:INVOLVED_IN]->(c)
          WITH c
          UNWIND $vehicles AS vehicle
            MERGE (v:Vehicle {registration: vehicle.registration, model: vehicle.model, color: vehicle.color})
            MERGE (v)-[:LINKED_TO]->(c)
          WITH c
          UNWIND $locations AS location
            MERGE (l:Location {name: location.name, latitude: location.latitude, longitude: location.longitude})
            MERGE (c)-[:OCCURRED_AT]->(l)
          `,
          {
            ...params,
            persons: personData,
            vehicles: vehicleData,
            locations: locationData,
          }
        );
      });
    }
  } catch (error) {
    console.warn('Neo4j seeding skipped due to connection issue. Backend will continue without graph seed.', {
      message: (error as Error).message,
    });
  } finally {
    await session.close();
    await driver.close();
  }
}

async function main() {
  const roles = [
    { name: 'Admin', description: 'Platform administrator with full permissions.' },
    { name: 'SP', description: 'Superintendent of Police.' },
    { name: 'DSP', description: 'Deputy Superintendent of Police.' },
    { name: 'Inspector', description: 'Inspector-level investigator.' },
    { name: 'Officer', description: 'Patrol officer and case investigator.' },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
  }

  const categories = [
    { name: 'Theft', description: 'Property and vehicle theft incidents.' },
    { name: 'Assault', description: 'Violence and physical assault cases.' },
    { name: 'Cybercrime', description: 'Online fraud, phishing, and hacking.' },
  ];

  for (const category of categories) {
    await prisma.crimeCategory.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    });
  }

  const adminEmail = 'admin@ksp.local';
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      username: 'admin',
      email: adminEmail,
      passwordHash: await bcrypt.hash('Admin@1234', 12),
      fullName: 'KSP System Administrator',
      role: { connect: { name: 'Admin' } },
      phoneNumber: '+919000000000',
    },
  });

  const theftCategory = await prisma.crimeCategory.findUnique({ where: { name: 'Theft' } });
  const assaultCategory = await prisma.crimeCategory.findUnique({ where: { name: 'Assault' } });
  const cyberCategory = await prisma.crimeCategory.findUnique({ where: { name: 'Cybercrime' } });

  if (!theftCategory || !assaultCategory || !cyberCategory) {
    throw new Error('Required categories not found after seeding.');
  }

  const cases = [
    {
      caseId: 'CASE-001',
      title: 'Whitefield Vehicle Theft',
      description: 'A stolen motorcycle recovered from a warehouse near Whitefield.',
      status: 'INVESTIGATION',
      priority: 'HIGH',
      crimeCategoryId: theftCategory.id,
      assignedToId: adminUser.id,
      firs: {
        create: [
          {
            firNumber: 'FIR-1001',
            filingDate: new Date('2026-07-08T10:00:00Z'),
            station: 'Whitefield Police Station',
            description: 'Motorcycle theft reported after CCTV evidence review.',
          },
        ],
      },
      persons: {
        create: [
          {
            firstName: 'Ramesh',
            lastName: 'Kumar',
            alias: 'Shivu',
            phoneNumber: '+919812345678',
            address: 'Whitefield, Bangalore',
          },
        ],
      },
      vehicles: {
        create: [
          {
            registration: 'KA01AB1234',
            model: 'Royal Enfield Classic 350',
            color: 'Black',
            ownerName: 'Ravi Sharma',
          },
        ],
      },
      locations: {
        create: [
          {
            name: 'Whitefield Warehouse',
            description: 'Abandoned warehouse used to stash stolen vehicles.',
            latitude: 12.9695,
            longitude: 77.7499,
          },
          {
            name: 'Marathahalli Junction',
            description: 'Primary surveillance location for suspects.',
            latitude: 12.9566,
            longitude: 77.7012,
          },
        ],
      },
      evidences: {
        create: [
          {
            name: 'Traffic camera footage',
            type: 'VIDEO',
            fileKey: 'evidence/video/whitefield-theft.mp4',
          },
        ],
      },
    },
    {
      caseId: 'CASE-002',
      title: 'MG Road Assault',
      description: 'A physical assault incident in MG Road area with multiple witnesses.',
      status: 'OPEN',
      priority: 'MEDIUM',
      crimeCategoryId: assaultCategory.id,
      assignedToId: adminUser.id,
      firs: {
        create: [
          {
            firNumber: 'FIR-1002',
            filingDate: new Date('2026-07-10T14:30:00Z'),
            station: 'Cubbon Park Police Station',
            description: 'Victim claimed assault by a riding duo.',
          },
        ],
      },
      persons: {
        create: [
          {
            firstName: 'Sunita',
            lastName: 'Patil',
            alias: 'Suni',
            phoneNumber: '+919876543210',
            address: 'MG Road, Bangalore',
          },
          {
            firstName: 'Anil',
            lastName: 'Shetty',
            alias: '',
            phoneNumber: '+919812345679',
            address: 'Ulsoor, Bangalore',
          },
        ],
      },
      vehicles: {
        create: [
          {
            registration: 'KA05CD6789',
            model: 'Honda Activa',
            color: 'White',
            ownerName: 'Anil Shetty',
          },
        ],
      },
      locations: {
        create: [
          {
            name: 'MG Road Crossing',
            description: 'Assault location at a busy intersection.',
            latitude: 12.9760,
            longitude: 77.6065,
          },
        ],
      },
      evidences: {
        create: [
          {
            name: 'Eyewitness statements',
            type: 'DOCUMENT',
            fileKey: 'evidence/documents/mg-road-witness.pdf',
          },
        ],
      },
    },
    {
      caseId: 'CASE-003',
      title: 'Electronic Fraud Near Koramangala',
      description: 'A fraud ring targeting shoppers through fake payment portals.',
      status: 'OPEN',
      priority: 'CRITICAL',
      crimeCategoryId: cyberCategory.id,
      assignedToId: adminUser.id,
      firs: {
        create: [
          {
            firNumber: 'FIR-1003',
            filingDate: new Date('2026-07-11T09:15:00Z'),
            station: 'Koramangala Cyber Cell',
            description: 'Reports of fake payment links and account takeovers.',
          },
        ],
      },
      persons: {
        create: [
          {
            firstName: 'Nikhil',
            lastName: 'Rao',
            alias: 'Niks',
            phoneNumber: '+919812345680',
            address: 'Koramangala, Bangalore',
          },
        ],
      },
      vehicles: {
        create: [
          {
            registration: 'KA03EF1122',
            model: 'Toyota Innova',
            color: 'Grey',
            ownerName: 'Nikhil Rao',
          },
        ],
      },
      locations: {
        create: [
          {
            name: 'Koramangala Cyber Hub',
            description: 'Reported location used by suspects to operate fraudulent portals.',
            latitude: 12.9352,
            longitude: 77.6245,
          },
        ],
      },
      evidences: {
        create: [
          {
            name: 'Server log export',
            type: 'DOCUMENT',
            fileKey: 'evidence/documents/cyber-fraud-log.json',
          },
        ],
      },
    },
  ];

  const createdCases: Array<any> = [];
  for (const caseData of cases) {
    const existingCase = await prisma.caseRecord.findFirst({ where: { title: caseData.title } });

    const createdCase = existingCase
      ? await prisma.caseRecord.update({
          where: { id: existingCase.id },
          data: {
            title: caseData.title,
            description: caseData.description,
            status: caseData.status as any,
            priority: caseData.priority as any,
            assignedToId: caseData.assignedToId,
          },
          include: {
            persons: true,
            vehicles: true,
            locations: true,
          },
        })
      : await prisma.caseRecord.create({
          data: {
            title: caseData.title,
            description: caseData.description,
            status: caseData.status as any,
            priority: caseData.priority as any,
            crimeCategory: { connect: { id: caseData.crimeCategoryId } },
            assignedTo: { connect: { id: caseData.assignedToId } },
            firs: caseData.firs,
            persons: caseData.persons,
            vehicles: caseData.vehicles,
            locations: caseData.locations,
            evidences: {
              create: caseData.evidences.create.map((evidence: any) => ({
                ...evidence,
                type: evidence.type as any,
              })),
            },
          },
          include: {
            persons: true,
            vehicles: true,
            locations: true,
          },
        });

    createdCases.push(createdCase);
  }

  await prisma.crimeLink.upsert({
    where: { id: 'CL-001' },
    update: {},
    create: {
      id: 'CL-001',
      sourceCase: { connect: { id: createdCases[0].id } },
      targetCase: { connect: { id: createdCases[1].id } },
      relationship: 'Associated Suspects',
      confidenceScore: 0.82,
    },
  });

  await seedNeo4j(createdCases);

  console.log('Seed complete', { adminId: adminUser.id, seededCases: createdCases.length });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
