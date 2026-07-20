import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../services/api';
import AppShell from '../components/AppShell';

const panelClass = 'rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.28)]';

const AiAssistantPage = () => {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiStatus, setAiStatus] = useState<{ connected: boolean; host: string; model: string } | null>(null);
  const [cases, setCases] = useState<any[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState('');

  useEffect(() => {
    api
      .get('/users/recent-cases')
      .then((res) => setCases(res.data.cases))
      .catch(() => setCases([]));

    api
      .get('/ai/status')
      .then((res) => setAiStatus(res.data))
      .catch(() => setAiStatus({ connected: false, host: 'http://ollama:11434', model: 'phi3:mini' }));
  }, []);

  const handleAsk = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResponse('');
    try {
      const res = await api.post('/ai/assistant', { question, caseId: selectedCaseId || undefined });
      setResponse(res.data.answer);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const backendMessage = err.response?.data?.details || err.response?.data?.message;
        setError(backendMessage || 'AI assistant failed. Check local model availability.');
      } else {
        setError('AI assistant failed. Check local model availability.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className={panelClass}>
          <p className="text-sm uppercase tracking-[0.28em] text-sky-300/80">On-premise intelligence</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">PRAHARI-X Local AI Assistant</h2>
          <p className="mt-2 text-slate-400 max-w-2xl">Ask the on-premise intelligence assistant for investigative context, link analysis, and short summaries without leaving the local stack.</p>
          <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-sm text-slate-300">
            {aiStatus?.connected ? (
              <p>Connected to <span className="text-sky-300">{aiStatus.model}</span> at <span className="text-sky-300">{aiStatus.host}</span>.</p>
            ) : (
              <p>AI connection is not ready yet. Start the <span className="text-sky-300">ollama</span> service and pull the model to enable live answers.</p>
            )}
          </div>
        </div>

        <form onSubmit={handleAsk} className={`${panelClass} space-y-4`}>
          <label className="block text-slate-200 text-sm font-medium">Question</label>
          <textarea
            rows={4}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 text-slate-100 outline-none transition focus:border-sky-500"
            placeholder="Enter an intelligence query, e.g. 'Summarize recent vehicle theft links in Bangalore'."
          />
          {cases.length > 0 ? (
            <div>
              <label className="block text-slate-200 text-sm font-medium">Apply question to case</label>
              <select
                value={selectedCaseId}
                onChange={(event) => setSelectedCaseId(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 text-slate-100 outline-none transition focus:border-sky-500"
              >
                <option value="">General intelligence</option>
                {cases.map((caseItem) => (
                  <option key={caseItem.id} value={caseItem.id}>
                    {caseItem.title} — {caseItem.crimeCategory} / {caseItem.status}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-400">
              No case data loaded yet. Run the backend seed so the assistant can use recent cases as context.
            </div>
          )}
          <button
            type="submit"
            disabled={loading || !question.trim() || !aiStatus?.connected}
            className="rounded-2xl bg-sky-500 px-5 py-3 text-white font-semibold transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Consulting model…' : 'Ask Assistant'}
          </button>
          {error && <div className="text-red-400">{error}</div>}
        </form>

        {response && (
          <div className={panelClass}>
            <h3 className="text-xl font-semibold text-white">Assistant Response</h3>
            <p className="mt-4 whitespace-pre-wrap text-slate-200">{response}</p>
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default AiAssistantPage;
