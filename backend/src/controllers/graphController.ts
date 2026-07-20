import { Request, Response } from 'express';
import { getNeo4jSession } from '../services/neo4jClient';

export const getGraphNodes = async (req: Request, res: Response) => {
  const session = getNeo4jSession();
  try {
    const result = await session.run('MATCH (n) RETURN n LIMIT 200');
    const nodes = result.records.map((record) => {
      const node = record.get('n');
      return {
        id: node.identity.toString(),
        labels: node.labels,
        properties: node.properties,
      };
    });
    res.json({ nodes });
  } catch (error) {
    res.status(500).json({ message: 'Graph node read failed' });
  } finally {
    await session.close();
  }
};

export const getGraphEdges = async (req: Request, res: Response) => {
  const session = getNeo4jSession();
  try {
    const result = await session.run('MATCH ()-[r]->() RETURN r LIMIT 200');
    const edges = result.records.map((record) => {
      const rel = record.get('r');
      return {
        id: rel.identity.toString(),
        type: rel.type,
        properties: rel.properties,
        start: rel.start.toString(),
        end: rel.end.toString(),
      };
    });
    res.json({ edges });
  } catch (error) {
    res.status(500).json({ message: 'Graph edge read failed' });
  } finally {
    await session.close();
  }
};

export const getCaseGraph = async (req: Request, res: Response) => {
  const session = getNeo4jSession();
  const { title } = req.params;

  try {
    const result = await session.run(
      `MATCH (c:Case {title: $title})-[r]-(n)
       RETURN c, collect(DISTINCT n) AS neighbors, collect(DISTINCT r) AS rels`,
      { title }
    );

    if (result.records.length === 0) {
      return res.json({ nodes: [], edges: [] });
    }

    const record = result.records[0];
    const caseNode = record.get('c');
    const neighborNodes = record.get('neighbors');
    const relations = record.get('rels');

    const nodeSet = new Map<string, any>();
    const addNode = (node: any) => {
      const id = node.identity.toString();
      if (!nodeSet.has(id)) {
        nodeSet.set(id, {
          id,
          labels: node.labels,
          properties: node.properties,
        });
      }
    };

    addNode(caseNode);
    neighborNodes.forEach((node: any) => addNode(node));

    const edgeList = relations.map((rel: any) => ({
      id: rel.identity.toString(),
      source: rel.start.toString(),
      target: rel.end.toString(),
      type: rel.type,
      properties: rel.properties,
    }));

    res.json({ nodes: Array.from(nodeSet.values()), edges: edgeList });
  } catch (error) {
    res.status(500).json({ message: 'Case graph read failed' });
  } finally {
    await session.close();
  }
};

export const createGraphSample = async (req: Request, res: Response) => {
  const session = getNeo4jSession();
  try {
    await session.writeTransaction(async (tx) => {
      await tx.run(
        `
        MERGE (r:Person {name: $name1, role: 'Suspect'})
        MERGE (v:Vehicle {registration: $reg, model: $model})
        MERGE (c:Case {caseId: $caseId, title: $title})
        MERGE (r)-[:OWNED]->(v)
        MERGE (r)-[:INVOLVED_IN]->(c)
        MERGE (v)-[:LINKED_TO]->(c)
      `,
        {
          name1: 'Ramesh Kumar',
          reg: 'KA01AB1234',
          model: 'Royal Enfield Classic 350',
          caseId: 'CASE-001',
          title: 'Vehicle Theft - Whitefield',
        }
      );
    });

    res.status(201).json({ message: 'Graph seed created.' });
  } catch (error) {
    res.status(500).json({ message: 'Graph seed creation failed.' });
  } finally {
    await session.close();
  }
};
