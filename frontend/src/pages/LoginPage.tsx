import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Please enter both username and password.');
      setLoading(false);
      return;
    }

    try {
      const response = await api.post('/auth/login', { username, password });
      setAuth(response.data.token, response.data.user);
      navigate('/dashboard');
    } catch (err: any) {
      const message = err?.response?.data?.message;
      setError(message === 'Invalid credentials.' ? 'Invalid username or password.' : message || 'Login failed. Please verify your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.18),_transparent_40%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.18),_transparent_35%),#020817] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl rounded-[2rem] overflow-hidden shadow-[0_35px_140px_rgba(15,23,42,0.45)] border border-slate-800 bg-slate-950/95 backdrop-blur-xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-6">
          <div className="relative overflow-hidden px-8 py-10 bg-slate-900/90">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(56,189,248,0.22),_transparent_20%),radial-gradient(circle_at_bottom_left,_rgba(14,165,233,0.18),_transparent_25%)]" />
            <div className="relative z-10 flex h-full flex-col justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-sky-300/80">Karnataka State Police</p>
                <h1 className="mt-5 text-4xl font-semibold text-white">PRAHARI-X Dashboard</h1>
                <p className="mt-4 text-slate-300 leading-7">Secure login to the local-first intelligence platform for case analytics, crime mapping, and officer coordination.</p>
              </div>

              <div className="mt-10 rounded-[2rem] border border-slate-700/70 bg-slate-950/80 p-6 shadow-xl">
                <p className="text-sm uppercase tracking-[0.32em] text-sky-300/80">Quick Access</p>
                <div className="mt-4 rounded-3xl border border-slate-700 bg-slate-900 p-4 text-slate-100">
                  <p className="text-sm">Seed credentials</p>
                  <p className="mt-3 text-sm"><span className="font-semibold text-slate-50">Username:</span> admin</p>
                  <p className="text-sm"><span className="font-semibold text-slate-50">Password:</span> Admin@1234</p>
                </div>
              </div>
            </div>
          </div>

          <div className="px-8 py-10 bg-[#020a18]">
            <div className="mb-8 text-center">
              <p className="text-sm uppercase tracking-[0.32em] text-sky-300">Secure Sign In</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">Welcome back</h2>
              <p className="mt-2 text-slate-400">Enter your credentials to continue to the Karnataka State Police system.</p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm text-slate-300 mb-2">Username</label>
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-5 py-3 text-white outline-none transition focus:border-sky-500"
                  placeholder="Enter your username"
                  autoComplete="username"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-5 py-3 text-white outline-none transition focus:border-sky-500"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
              </div>

              {error && <div className="rounded-3xl border border-red-600 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-3xl bg-sky-500 px-5 py-3 text-white font-semibold transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </button>

              <div className="text-center text-sm text-slate-400">
                New to PRAHARI-X?{' '}
                <Link to="/register" className="text-sky-300 hover:text-sky-200 font-semibold">
                  Create an account
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
