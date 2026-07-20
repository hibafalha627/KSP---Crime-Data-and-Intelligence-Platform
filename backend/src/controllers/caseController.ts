import { Request, Response } from 'express';
import prisma from '../prisma/client';

export const searchCases = async (req: Request, res: Response) => {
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

  return res.json({
    results: results.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      status: item.status,
      priority: item.priority,
      crimeCategory: item.crimeCategory.name,
    })),
  });
};

export const getCaseById = async (req: Request, res: Response) => {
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

  return res.json({ caseRecord });
};
