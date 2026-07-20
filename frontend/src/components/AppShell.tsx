import { motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const AppShell = ({ children }: { children: React.ReactNode }) => {
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { to: '/dashboard', label: 'Overview' },
    { to: '/analytics', label: 'Analytics' },
    { to: '/network', label: 'Network' },
    { to: '/map', label: 'Hotspot Map' },
    { to: '/assistant', label: 'AI Assistant' },
    { to: '/search', label: 'Case Search' },
  ];

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.12),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.12),_transparent_25%),#081120] text-slate-200">
      <div className="border-b border-slate-700/50 py-4 px-6 backdrop-blur-xl bg-[#07101c]/85 sticky top-0 z-20">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">PRAHARI-X | KSP Intelligence</p>
            <h2 className="text-2xl font-semibold">Command Center</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {navItems.map((item) => {
              const active = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-full border px-4 py-2 text-sm transition ${active ? 'border-sky-400 bg-sky-500/15 text-white shadow-[0_0_0_1px_rgba(56,189,248,0.25)]' : 'border-slate-700 bg-slate-900/80 text-slate-200 hover:bg-slate-800'}`}
                >
                  {item.label}
                </Link>
              );
            })}
            <button onClick={handleLogout} className="rounded-full border border-red-500 bg-red-600/10 px-4 py-2 text-sm text-red-300 transition hover:bg-red-600/20">
              Logout
            </button>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1">Local-first deployment</span>
          <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1">JWT protected</span>
          <span className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1">Role-aware views</span>
          {user && <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-sky-200">Signed in as {user.fullName} ({user.role})</span>}
        </div>
      </div>
      <motion.main className="p-6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {children}
      </motion.main>
    </div>
  );
};

export default AppShell;
