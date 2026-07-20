import { Request, Response } from 'express';
import prisma from '../prisma/client';

export const getDashboardSummary = async (req: Request, res: Response) => {
  const totalCases = await prisma.caseRecord.count();
  const activeInvestigations = await prisma.caseRecord.count({ where: { status: 'INVESTIGATION' } });
  const totalPersons = await prisma.person.count();
  const totalVehicles = await prisma.vehicle.count();

  const categoryCounts = await prisma.crimeCategory.findMany({
    select: {
      name: true,
      cases: {
        select: { id: true },
      },
    },
  });

  const crimeCategories = categoryCounts.map((category: { name: string; cases: { id: string }[] }) => ({
    category: category.name,
    cases: category.cases.length,
  }));

  res.json({
    totalCases,
    activeInvestigations,
    totalPersons,
    totalVehicles,
    crimeCategories,
  });
};

export const getHotspotTrend = async (req: Request, res: Response) => {
  const hotspots = await prisma.location.groupBy({
    by: ['name', 'latitude', 'longitude'],
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 10,
  });

  res.json({
    hotspots: hotspots.map((item: { name: string; latitude: number; longitude: number; _count: { id: number } }) => ({
      location: item.name,
      incidents: item._count.id,
      latitude: item.latitude,
      longitude: item.longitude,
    })),
  });
};

export const getGraphSummary = async (req: Request, res: Response) => {
  const nodes = await prisma.networkNode.count();
  const edges = await prisma.networkEdge.count();
  res.json({ nodes, edges });
};
