import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactFlow, { MiniMap, Controls, Background, Node, Edge } from 'react-flow-renderer';
import api from '../services/api';
import AppShell from '../components/AppShell';

const panelClass = 'rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.28)]';

const badgeClass = 'rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs uppercase tracking-[0.22em] text-slate-300';

const CaseDetailPage = () => {
  const { id } = useParams();
  const [caseRecord, setCaseRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [riskLoading, setRiskLoading] = useState(false);
  const [riskError, setRiskError] = useState('');
  const [riskAssessment, setRiskAssessment] = useState<any>(null);
  const [graphLoading, setGraphLoading] = useState(false);
  const [graphError, setGraphError] = useState('');
  const [graphNodes, setGraphNodes] = useState<Node[]>([]);
  const [graphEdges, setGraphEdges] = useState<Edge[]>([]);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api
      .get(`/users/cases/${id}`)
      .then((res) => setCaseRecord(res.data.caseRecord))
      .catch(() => setError('Unable to load case details.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!caseRecord?.title) return;

    setRiskLoading(true);
    setRiskError('');
    setRiskAssessment(null);

    const derivedLocation = caseRecord.locations?.map((location: any) => location.name).filter(Boolean).join(', ');

    api
      .post('/predictions/risk', {
        title: caseRecord.title,
        description: caseRecord.description,
        location: derivedLocation,
        primaryType: caseRecord.crimeCategory,
      })
      .then((res) => setRiskAssessment(res.data.prediction))
      .catch((err) => setRiskError(err?.response?.data?.message || 'Risk model unavailable.'))
      .finally(() => setRiskLoading(false));

    setGraphLoading(true);
    setGraphError('');

    api
      .get(`/graph/case/${encodeURIComponent(caseRecord.title)}`)
      .then((res) => {
        const nodes = res.data.nodes.map((item: any, index: number) => ({
          id: item.id,
          position: { x: (index % 6) * 180 + 40, y: Math.floor(index / 6) * 120 + 40 },
          data: { label: item.properties.name || item.properties.title || item.labels.join(', ') },
          style: {
            border: '1px solid rgba(148, 163, 184, 0.4)',
            borderRadius: '14px',
            padding: 12,
            background: '#0f172a',
            color: '#f8fafc',
          },
        }));
        const edges = res.data.edges.map((item: any) => ({
          id: item.id,
          source: item.source,
          target: item.target,
          animated: true,
          style: { stroke: '#60a5fa' },
          label: item.type,
        }));
        setGraphNodes(nodes);
        setGraphEdges(edges);
      })
      .catch(() => setGraphError('No graph data available for this case.'))
      .finally(() => setGraphLoading(false));
  }, [caseRecord?.title]);

  const handleAskCaseAssistant = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!caseRecord?.id || !aiQuestion.trim()) return;

    setAiLoading(true);
    setAiError('');
    setAiResponse('');

    try {
      const res = await api.post('/ai/assistant', {
        question: aiQuestion,
        caseId: caseRecord.id,
      });
      setAiResponse(res.data.answer);
    } catch (err) {
      setAiError('Case-specific AI query failed.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className={panelClass}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-sky-300/80">Case intelligence</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Case Details</h2>
              <p className="mt-2 text-slate-400">Detailed view for investigative case records with graph links, evidence, and AI follow-up.</p>
            </div>
            <Link to="/search" className="rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm text-slate-200 transition hover:border-sky-500">
              Back to search
            </Link>
          </div>
        </div>

        {loading ? (
          <div className={panelClass + ' text-slate-400'}>Loading...</div>
        ) : error ? (
          <div className="rounded-[2rem] border border-red-500 bg-red-500/10 p-6 text-red-200">{error}</div>
        ) : caseRecord ? (
          <div className="space-y-6">
            <div className={panelClass}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h3 className="text-2xl font-semibold text-white">{caseRecord.title}</h3>
                  <p className="mt-2 text-slate-400">{caseRecord.description}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={badgeClass}>{caseRecord.crimeCategory}</span>
                  <span className={badgeClass}>{caseRecord.status}</span>
                  <span className={badgeClass}>{caseRecord.priority}</span>
                </div>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                  <p className="text-slate-400 text-sm">Category</p>
                  <p className="text-white font-semibold">{caseRecord.crimeCategory}</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                  <p className="text-slate-400 text-sm">Status</p>
                  <p className="text-white font-semibold">{caseRecord.status}</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                  <p className="text-slate-400 text-sm">Priority</p>
                  <p className="text-white font-semibold">{caseRecord.priority}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className={panelClass}>
                <h4 className="text-lg font-semibold text-white">Locations</h4>
                <ul className="mt-4 space-y-3 text-slate-300">
                  {caseRecord.locations.map((location: any) => (
                    <li key={location.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                      <p className="font-medium text-slate-200">{location.name}</p>
                      <p className="text-slate-400 text-sm">{location.description}</p>
                    </li>
                  ))}
                  {!caseRecord.locations.length && <li className="text-slate-500">No location entries found.</li>}
                </ul>
              </div>

              <div className={panelClass}>
                <h4 className="text-lg font-semibold text-white">Persons & Vehicles</h4>
                <div className="mt-4 space-y-4 text-slate-300">
                  <div>
                    <p className="font-medium text-slate-200">People</p>

                <div className={panelClass}>
                  <h4 className="text-lg font-semibold text-white">Risk Assessment</h4>
                  {riskLoading ? (
                    <p className="mt-4 text-slate-400">Running the trained crime-risk model...</p>
                  ) : riskError ? (
                    <p className="mt-4 text-slate-400">{riskError}</p>
                  ) : riskAssessment ? (
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                        <p className="text-slate-400 text-sm">Predicted risk</p>
                        <p className="mt-2 text-2xl font-semibold text-white">{riskAssessment.label}</p>
                      </div>
                      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                        <p className="text-slate-400 text-sm">Confidence</p>
                        <p className="mt-2 text-2xl font-semibold text-white">{(riskAssessment.confidence * 100).toFixed(1)}%</p>
                      </div>
                      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                        <p className="text-slate-400 text-sm">Model rationale</p>
                        <p className="mt-2 text-sm text-slate-200">{riskAssessment.rationale?.[0] || 'No rationale available.'}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-4 text-slate-400">No risk result available.</p>
                  )}
                </div>
                    {caseRecord.persons.map((person: any) => (
                      <div key={person.id} className="mt-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
                        <p>{person.firstName} {person.lastName}</p>
                        <p className="text-slate-400 text-sm">{person.alias || 'No alias'}</p>
                      </div>
                    ))}
                    {!caseRecord.persons.length && <p className="mt-2 text-slate-500">No person records associated.</p>}
                  </div>
                  <div>
                    <p className="font-medium text-slate-200">Vehicles</p>
                    {caseRecord.vehicles.map((vehicle: any) => (
                      <div key={vehicle.id} className="mt-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
                        <p>{vehicle.model} ({vehicle.registration})</p>
                        <p className="text-slate-400 text-sm">{vehicle.color}</p>
                      </div>
                    ))}
                    {!caseRecord.vehicles.length && <p className="mt-2 text-slate-500">No vehicles recorded.</p>}
                  </div>
                </div>
              </div>
            </div>

            <div className={panelClass}>
              <h4 className="text-lg font-semibold text-white">Evidence & FIRs</h4>
              <div className="mt-4 space-y-4 text-slate-300">
                <div>
                  <p className="font-medium text-slate-200">FIRs</p>
                  {caseRecord.firs.map((fir: any) => (
                    <div key={fir.id} className="mt-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
                      <p>{fir.firNumber} • {new Date(fir.filingDate).toLocaleDateString()}</p>
                      <p className="text-slate-400 text-sm">{fir.station}</p>
                    </div>
                  ))}
                  {!caseRecord.firs.length && <p className="mt-2 text-slate-500">No FIR entries found.</p>}
                </div>
                <div>
                  <p className="font-medium text-slate-200">Evidence</p>
                  {caseRecord.evidences.map((evidence: any) => (
                    <div key={evidence.id} className="mt-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
                      <p>{evidence.name}</p>
                      <p className="text-slate-400 text-sm">{evidence.type}</p>
                    </div>
                  ))}
                  {!caseRecord.evidences.length && <p className="mt-2 text-slate-500">No evidence items attached.</p>}
                </div>
              </div>
            </div>

            <div className={panelClass}>
              <h4 className="text-lg font-semibold text-white">Case Graph</h4>
              {graphLoading ? (
                <div className="mt-6 text-slate-400">Loading graph data...</div>
              ) : graphError ? (
                <div className="mt-6 text-slate-400">{graphError}</div>
              ) : graphNodes.length ? (
                <div className="mt-4 h-[520px] rounded-3xl border border-slate-800 bg-slate-900/80 p-2">
                  <ReactFlow nodes={graphNodes} edges={graphEdges} fitView fitViewOptions={{ padding: 0.1 }}>
                    <MiniMap nodeColor={(node) => (node.data.label?.includes('Person') ? '#2563eb' : '#0ea5e9')} />
                    <Controls />
                    <Background gap={16} color="#0b1220" />
                  </ReactFlow>
                </div>
              ) : (
                <div className="mt-6 text-slate-400">No graph data found for this case.</div>
              )}
            </div>

            <div className={panelClass}>
              <h4 className="text-lg font-semibold text-white">Ask AI About This Case</h4>
              <form onSubmit={handleAskCaseAssistant} className="mt-4 space-y-4">
                <textarea
                  rows={4}
                  value={aiQuestion}
                  onChange={(event) => setAiQuestion(event.target.value)}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 text-slate-100 outline-none transition focus:border-sky-500"
                  placeholder="Ask the assistant about case links, suspects, or evidence summarization."
                />
                <button
                  type="submit"
                  disabled={aiLoading || !aiQuestion.trim()}
                  className="rounded-2xl bg-sky-500 px-5 py-3 text-white font-semibold transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {aiLoading ? 'Querying assistant…' : 'Ask about this case'}
                </button>
              </form>
              {aiError && <div className="mt-4 text-red-400">{aiError}</div>}
              {aiResponse && (
                <div className="mt-6 rounded-3xl border border-slate-800 bg-slate-900/80 p-4 text-slate-200">
                  <h5 className="text-base font-semibold text-white">AI Answer</h5>
                  <p className="mt-3 whitespace-pre-wrap">{aiResponse}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className={panelClass + ' text-slate-400'}>Case details are not available.</div>
        )}
      </div>
    </AppShell>
  );
};

export default CaseDetailPage;
