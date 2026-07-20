import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import AppShell from '../components/AppShell';

const panelClass = 'rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.28)]';

const DashboardPage = () => {
  const user = useAuthStore((state) => state.user);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/summary')
      .then((res) => setSummary(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-[2rem] border border-slate-800 bg-[linear-gradient(135deg,rgba(2,132,199,0.18),rgba(15,23,42,0.95)_60%)] p-8 shadow-[0_25px_90px_rgba(15,23,42,0.35)]">
          <p className="text-sm uppercase tracking-[0.3em] text-sky-300/80 mb-3">PRAHARI-X Command Center</p>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-4xl font-semibold text-white">Welcome{user ? `, ${user.fullName}` : ''}</h1>
              <p className="mt-3 max-w-2xl text-slate-300">Enterprise intelligence dashboard for Karnataka State Police investigations, with quick access to network analysis, hotspot mapping, and case search.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/search" className="rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-400">
                Search cases
              </Link>
              <Link to="/assistant" className="rounded-full border border-slate-700 bg-slate-950/70 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-sky-500">
                Ask AI Assistant
              </Link>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link to="/analytics" className="rounded-full bg-slate-900/90 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800">
            View Analytics
          </Link>
          <Link to="/network" className="rounded-full bg-slate-900/90 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800">
            Explore Network Graph
          </Link>
          <Link to="/map" className="rounded-full bg-slate-900/90 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800">
            Open Hotspot Map
          </Link>
        </div>

        <section className="grid gap-6 md:grid-cols-3">
          <div className={panelClass}>
            <p className="text-slate-400 uppercase text-xs tracking-[0.25em] mb-3">Total Cases</p>
            <p className="text-5xl font-semibold text-white">{loading ? '—' : summary?.totalCases ?? '—'}</p>
            <p className="mt-2 text-slate-400 text-sm">Cases in the database across all investigations.</p>
          </div>
          <div className={panelClass}>
            <p className="text-slate-400 uppercase text-xs tracking-[0.25em] mb-3">Active Investigations</p>
            <p className="text-5xl font-semibold text-white">{loading ? '—' : summary?.activeInvestigations ?? '—'}</p>
            <p className="mt-2 text-slate-400 text-sm">Current cases actively under investigation.</p>
          </div>
          <div className={panelClass}>
            <p className="text-slate-400 uppercase text-xs tracking-[0.25em] mb-3">Total Entities</p>
            <p className="text-5xl font-semibold text-white">{loading ? '—' : (summary?.totalPersons ?? 0) + (summary?.totalVehicles ?? 0)}</p>
            <p className="mt-2 text-slate-400 text-sm">Combined persons and vehicles captured in the system.</p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className={panelClass}>
            <p className="text-sm uppercase tracking-[0.25em] text-sky-300/80">Investigation shortcuts</p>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <p>Use case search to jump directly into an incident record.</p>
              <p>Open the network graph to inspect linked suspects and vehicles.</p>
              <p>Use the hotspot map to prioritize response across high-incident locations.</p>
            </div>
          </div>
          <div className={panelClass}>
            <p className="text-sm uppercase tracking-[0.25em] text-sky-300/80">Current access</p>
            <div className="mt-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
              <p className="text-slate-200 font-medium">{user ? user.role : 'Signed out'}</p>
              <p className="mt-2 text-slate-400 text-sm">The dashboard is tuned for your current role and protected API access.</p>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
};

export default DashboardPage;
