import prisma from '../prisma/client';

export const getRecentCaseContext = async () => {
  const cases = await prisma.caseRecord.findMany({
    take: 5,
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      title: true,
      status: true,
      priority: true,
      description: true,
      crimeCategory: { select: { name: true } },
    },
  });

  return cases
    .map(
      (item) =>
        `- ${item.title} [${item.crimeCategory.name}] (${item.status}/${item.priority})\n  ${item.description}`
    )
    .join('\n');
};

export const getHotspotContext = async () => {
  const hotspots = await prisma.location.groupBy({
    by: ['name'],
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 5,
  });

  return hotspots
    .map((item) => `- ${item.name}: ${item._count.id} incidents`)
    .join('\n');
};

export const getGraphSummaryContext = async () => {
  const nodes = await prisma.networkNode.count();
  const edges = await prisma.networkEdge.count();
  return `Graph contains ${nodes} nodes and ${edges} edges.`;
};

export const getCaseContext = async (caseId: string) => {
  const caseRecord = await prisma.caseRecord.findUnique({
    where: { id: caseId },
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
    return '';
  }

  const people = caseRecord.persons
    .map((person) => `- ${person.firstName} ${person.lastName}${person.alias ? ` (${person.alias})` : ''}`)
    .join('\n') || '- None reported';

  const vehicles = caseRecord.vehicles
    .map((vehicle) => `- ${vehicle.model} (${vehicle.registration})${vehicle.color ? `, ${vehicle.color}` : ''}`)
    .join('\n') || '- None reported';

  const locations = caseRecord.locations
    .map((location) => `- ${location.name}${location.description ? `: ${location.description}` : ''}`)
    .join('\n') || '- None reported';

  const firs = caseRecord.firs
    .map((fir) => `- ${fir.firNumber} at ${fir.station} on ${fir.filingDate.toISOString().split('T')[0]}`)
    .join('\n') || '- None reported';

  const evidences = caseRecord.evidences
    .map((evidence) => `- ${evidence.name} (${evidence.type})`)
    .join('\n') || '- None reported';

  return [`Case context for ${caseRecord.title}:`, `Category: ${caseRecord.crimeCategory.name}`, `Status: ${caseRecord.status}`, `Priority: ${caseRecord.priority}`, `Description: ${caseRecord.description}`, `Locations:\n${locations}`, `People:\n${people}`, `Vehicles:\n${vehicles}`, `FIRs:\n${firs}`, `Evidence:\n${evidences}`].join('\n\n');
};

export const buildAiPrompt = async (question: string, caseId?: string) => {
  const recentCaseContext = await getRecentCaseContext();
  const hotspotContext = await getHotspotContext();
  const graphContext = await getGraphSummaryContext();
  const caseContext = caseId ? await getCaseContext(caseId) : '';

  const promptParts = [
    `Local Intelligence Context:`,
    `Recent cases:\n${recentCaseContext}`,
    `Hotspots:\n${hotspotContext}`,
    graphContext,
  ];

  if (caseContext) {
    promptParts.push(`Case-specific context:\n${caseContext}`);
  }

  promptParts.push(`\nQuestion: ${question}`);

  return promptParts.join('\n\n');
};
