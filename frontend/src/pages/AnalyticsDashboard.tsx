import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import AppShell from '../components/AppShell';

const panelClass = 'rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.28)]';

const AnalyticsDashboard = () => {
  const [summary, setSummary] = useState<any>(null);
  const [hotspots, setHotspots] = useState<any[]>([]);
  const [graphSummary, setGraphSummary] = useState<any>(null);

  useEffect(() => {
    api.get('/analytics/summary').then((res) => setSummary(res.data)).catch(console.error);
    api.get('/analytics/hotspots').then((res) => setHotspots(res.data.hotspots)).catch(console.error);
    api.get('/analytics/graph-summary').then((res) => setGraphSummary(res.data)).catch(console.error);
  }, []);

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap gap-3">
        <Link to="/network" className="rounded-full bg-slate-900/90 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800">
          Explore Network
        </Link>
        <Link to="/map" className="rounded-full bg-slate-900/90 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800">
          View Hotspot Map
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <div className={panelClass}>
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Total Cases</p>
          <p className="mt-4 text-5xl font-semibold text-white">{summary?.totalCases ?? '—'}</p>
        </div>
        <div className={panelClass}>
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Active Investigations</p>
          <p className="mt-4 text-5xl font-semibold text-white">{summary?.activeInvestigations ?? '—'}</p>
        </div>
        <div className={panelClass}>
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Graph Network</p>
          <p className="mt-4 text-5xl font-semibold text-white">{graphSummary?.nodes ?? '—'}</p>
          <p className="text-slate-400 text-sm mt-2">Nodes / Edges: {graphSummary ? `${graphSummary.nodes} / ${graphSummary.edges}` : '—'}</p>
        </div>
      </div>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className={panelClass}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Crime Hotspots</h3>
            <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Top 10</span>
          </div>
          <div className="mt-6 space-y-4">
            {hotspots.map((hotspot) => (
              <div key={hotspot.location} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-white font-medium">{hotspot.location}</span>
                  <span className="text-sky-400 font-semibold">{hotspot.incidents}</span>
                </div>
              </div>
            ))}
            {!hotspots.length && <p className="text-slate-500">No hotspot data available yet. Once incidents are seeded, this panel will rank the busiest locations.</p>}
          </div>
        </div>

        <div className={panelClass}>
          <h3 className="text-lg font-semibold text-white">Crime Categories</h3>
          <div className="mt-6 space-y-3">
            {summary?.crimeCategories?.map((item: any) => (
              <div key={item.category} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                <span className="text-slate-200">{item.category}</span>
                <span className="text-sky-400 font-semibold">{item.cases}</span>
              </div>
            ))}
            {!summary?.crimeCategories?.length && <p className="text-slate-500">Waiting for category metadata to appear here.</p>}
          </div>
        </div>
      </section>
    </AppShell>
  );
};

export default AnalyticsDashboard;
