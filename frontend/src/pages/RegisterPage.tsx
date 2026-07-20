import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const RegisterPage = () => {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Officer');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!fullName || !username || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/register', {
        fullName,
        username,
        email,
        password,
        roleName: role,
      });
      setSuccess('Registration successful. Redirecting to login...');
      setTimeout(() => navigate('/login'), 1200);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.18),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.16),_transparent_25%),#020817] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl rounded-[2rem] bg-slate-950/90 border border-slate-800 shadow-[0_35px_120px_rgba(15,23,42,0.4)] backdrop-blur-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="relative px-8 py-10 bg-slate-900/85">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.2),_transparent_20%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.2),_transparent_20%)]" />
            <div className="relative z-10 space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-sky-300/80">PRAHARI-X Access</p>
                <h1 className="mt-5 text-4xl font-semibold text-white">Register a Police User</h1>
                <p className="mt-4 text-slate-300 leading-7">Create accounts for officers, inspectors and command staff with secure credentials and quick platform access.</p>
              </div>

              <div className="rounded-[2rem] border border-slate-700/70 bg-slate-950/80 p-6 text-slate-200 shadow-inner">
                <h2 className="text-sm uppercase tracking-[0.3em] text-sky-300/80">Role guidelines</h2>
                <ul className="mt-4 space-y-3 text-sm">
                  <li>• <span className="font-semibold text-white">Officer</span>: Field investigation and case updates.</li>
                  <li>• <span className="font-semibold text-white">Inspector</span>: Case review and evidence coordination.</li>
                  <li>• <span className="font-semibold text-white">DSP</span>: District monitoring and analytics.</li>
                  <li>• <span className="font-semibold text-white">SP</span>: Command operations oversight.</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="px-8 py-10 bg-[#020a18]">
            <div className="mb-8 text-center">
              <p className="text-sm uppercase tracking-[0.32em] text-sky-300">New registration</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">Create account</h2>
              <p className="mt-2 text-slate-400">Use the Karnataka State Police platform to register the next authorized user.</p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm text-slate-300 mb-2">Full Name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-5 py-3 text-white outline-none transition focus:border-sky-500"
                  placeholder="e.g. ACP Arjun Rao"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Username</label>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-5 py-3 text-white outline-none transition focus:border-sky-500"
                    placeholder="admin"
                    autoComplete="username"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-5 py-3 text-white outline-none transition focus:border-sky-500"
                    placeholder="admin@ksp.local"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-5 py-3 text-white outline-none transition focus:border-sky-500"
                    placeholder="Strong password"
                    autoComplete="new-password"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-5 py-3 text-white outline-none transition focus:border-sky-500"
                  >
                    <option>Officer</option>
                    <option>Inspector</option>
                    <option>DSP</option>
                    <option>SP</option>
                    <option>Admin</option>
                  </select>
                </div>
              </div>

              {error && <div className="rounded-3xl border border-red-600 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>}
              {success && <div className="rounded-3xl border border-emerald-500 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{success}</div>}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-3xl bg-sky-500 px-5 py-3 text-slate-950 font-semibold transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? 'Registering…' : 'Create account'}
              </button>

              <p className="text-center text-sm text-slate-400">
                Already registered?{' '}
                <Link to="/login" className="text-sky-300 hover:text-sky-200 font-semibold">
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
