import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import AppShell from '../components/AppShell';

const panelClass = 'rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.28)]';

const CaseSearchPage = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    try {
      const res = await api.get('/users/search-cases', { params: { q: query } });
      setResults(res.data.results);
    } catch (err) {
      setError('Search failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/users/search-cases', { params: { q: 'Bangalore' } })
      .then((res) => setResults(res.data.results))
      .catch(() => {});
  }, []);

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className={panelClass}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-sky-300/80">Investigation search</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Case Search</h2>
              <p className="mt-2 text-slate-400 max-w-2xl">Search case records by title, category, or location. Use precise terms to surface the right incident quickly.</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-sm text-slate-300">
              Try searches like <span className="text-sky-300">Whitefield</span>, <span className="text-sky-300">Theft</span>, or <span className="text-sky-300">MG Road</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSearch} className={`${panelClass} space-y-4`}>
          <label className="block text-slate-200 text-sm font-medium">Search query</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="flex-1 rounded-2xl border border-slate-700 bg-slate-950 p-4 text-slate-100 outline-none transition focus:border-sky-500"
              placeholder="Search by case title, crime type, or location"
            />
            <button type="submit" className="rounded-2xl bg-sky-500 px-6 py-3 text-white font-semibold transition hover:bg-sky-400 disabled:opacity-70" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
          {error && <div className="text-red-400">{error}</div>}
        </form>

        <div className={panelClass}>
          <h3 className="text-xl font-semibold text-white">Results</h3>
          <div className="mt-4 space-y-4">
            {results.length ? (
              results.map((item) => (
                <Link
                  key={item.id}
                  to={`/cases/${item.id}`}
                  className="block rounded-2xl border border-slate-800 bg-slate-900/80 p-4 transition hover:border-sky-500 hover:bg-slate-900"
                >
                  <p className="text-slate-200 font-semibold">{item.title}</p>
                  <p className="text-slate-400 text-sm">Category: {item.crimeCategory}</p>
                  <p className="text-slate-400 text-sm">Status: {item.status} • Priority: {item.priority}</p>
                  <p className="mt-2 text-slate-300 text-sm">{item.description}</p>
                </Link>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-6 text-slate-500">
                No cases found for this query. Try a location name, crime category, or broader keyword.
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default CaseSearchPage;
