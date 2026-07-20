import { useEffect, useState } from 'react';
import ReactFlow, { MiniMap, Controls, Background, Node, Edge } from 'react-flow-renderer';
import api from '../services/api';
import AppShell from '../components/AppShell';

const mapNodeType = (nodeType: string) => {
  if (nodeType.includes('Person')) return 'person';
  if (nodeType.includes('Vehicle')) return 'vehicle';
  if (nodeType.includes('Case')) return 'case';
  return 'default';
};

const NetworkGraphPage = () => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGraph = async () => {
      try {
        const [nodesRes, edgesRes] = await Promise.all([api.get('/graph/nodes'), api.get('/graph/edges')]);
        const mappedNodes = nodesRes.data.nodes.map((item: any, index: number) => ({
          id: item.id,
          type: 'default',
          position: { x: (index % 7) * 180 + 40, y: Math.floor(index / 7) * 120 + 40 },
          data: {
            label: item.properties.name || item.properties.title || item.properties.registration || item.labels.join(', '),
          },
          style: {
            border: '1px solid rgba(148, 163, 184, 0.4)',
            borderRadius: '14px',
            padding: 12,
            background: '#0f172a',
            color: '#f8fafc',
          },
        }));

        const mappedEdges = edgesRes.data.edges.map((item: any) => ({
          id: item.id,
          source: item.start,
          target: item.end,
          animated: true,
          style: { stroke: '#60a5fa' },
          label: item.type,
          markerEnd: {
            type: 'arrowclosed',
            color: '#60a5fa',
          },
        }));

        setNodes(mappedNodes);
        setEdges(mappedEdges);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchGraph();
  }, []);

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.28)]">
          <p className="text-sm uppercase tracking-[0.28em] text-sky-300/80">Graph intelligence</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Criminal Network Graph</h2>
          <p className="mt-2 text-slate-400 max-w-3xl">Visualize relationships between people, vehicles, and cases in the current intelligence graph.</p>
        </div>

        <div className="h-[720px] rounded-[2rem] border border-slate-800 bg-slate-950/80 p-4 shadow-[0_20px_70px_rgba(15,23,42,0.28)]">
          {loading ? (
            <div className="flex h-full items-center justify-center text-slate-400">Loading network graph...</div>
          ) : nodes.length ? (
            <ReactFlow nodes={nodes} edges={edges} fitView fitViewOptions={{ padding: 0.1 }}>
              <MiniMap nodeColor={(node) => (node.data.label?.includes('Person') ? '#2563eb' : '#0ea5e9')} />
              <Controls />
              <Background gap={16} color="#0b1220" />
            </ReactFlow>
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400">
              <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/60 px-6 py-5 text-center">
                <p className="text-slate-200 font-medium">No graph data available.</p>
                <p className="mt-2 text-sm text-slate-500">Seed or link cases in Neo4j to populate this view.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export default NetworkGraphPage;
