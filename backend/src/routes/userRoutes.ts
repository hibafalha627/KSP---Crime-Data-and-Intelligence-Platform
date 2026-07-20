import { Router } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import prisma from '../prisma/client';

const router = Router();

router.get('/', authenticate, authorize(['Admin', 'SP', 'DSP']), async (req: AuthRequest, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      email: true,
      fullName: true,
      phoneNumber: true,
      role: { select: { name: true } },
      active: true,
      createdAt: true,
    },
  });
  res.json(users);
});

router.get('/search-cases', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector', 'Officer']), async (req: AuthRequest, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    return res.status(400).json({ message: 'Query parameter q is required.' });
  }

  const results = await prisma.caseRecord.findMany({
    where: {
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { crimeCategory: { name: { contains: q, mode: 'insensitive' } } },
        { locations: { some: { name: { contains: q, mode: 'insensitive' } } } },
      ],
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      priority: true,
      crimeCategory: { select: { name: true } },
    },
    take: 30,
  });

  res.json({ results: results.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    status: item.status,
    priority: item.priority,
    crimeCategory: item.crimeCategory.name,
  })) });
});

router.get('/recent-cases', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector', 'Officer']), async (req: AuthRequest, res) => {
  const recentCases = await prisma.caseRecord.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 10,
    select: {
      id: true,
      title: true,
      status: true,
      priority: true,
      crimeCategory: { select: { name: true } },
    },
  });

  return res.json({ cases: recentCases.map((item) => ({
    id: item.id,
    title: item.title,
    status: item.status,
    priority: item.priority,
    crimeCategory: item.crimeCategory.name,
  })) });
});

router.get('/cases/:id', authenticate, authorize(['Admin', 'SP', 'DSP', 'Inspector', 'Officer']), async (req: AuthRequest, res) => {
  const { id } = req.params;

  const caseRecord = await prisma.caseRecord.findUnique({
    where: { id },
    include: {
      crimeCategory: { select: { name: true } },
      locations: true,
      persons: true,
      vehicles: true,
      firs: true,
      evidences: true,
    },
  });

  if (!caseRecord) {
    return res.status(404).json({ message: 'Case not found.' });
  }

  return res.json({
    caseRecord: {
      id: caseRecord.id,
      title: caseRecord.title,
      description: caseRecord.description,
      status: caseRecord.status,
      priority: caseRecord.priority,
      crimeCategory: caseRecord.crimeCategory.name,
      locations: caseRecord.locations,
      persons: caseRecord.persons,
      vehicles: caseRecord.vehicles,
      firs: caseRecord.firs,
      evidences: caseRecord.evidences,
    },
  });
});

export default router;
