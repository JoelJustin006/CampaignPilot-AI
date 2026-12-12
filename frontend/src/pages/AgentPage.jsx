import { useEffect, useState } from 'react';
import {
  Play,
  Download,
  Upload,
  Bot,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { EmptyState } from '../components/ui/EmptyState';
import {
  getAgentHealth,
  listDatasets,
  uploadDatasetCsv,
  startAgentRun,
  listAgentRuns,
  getAgentRun,
  listAgentRunCases,
  getOutputCsvDownloadUrl,
} from '../services/api';
import { useDataContext } from '../context/DataContext';

export function AgentPage() {
  const { refreshDataContext } = useDataContext();
  const [agentHealth, setAgentHealth] = useState(null);
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [runs, setRuns] = useState([]);
  const [activeRun, setActiveRun] = useState(null);
  const [cases, setCases] = useState([]);
  const [totalCases, setTotalCases] = useState(0);
  const [caseQuery, setCaseQuery] = useState('');
  const [selectedCase, setSelectedCase] = useState(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);

  async function refreshInitial() {
    try {
      const [h, ds, r] = await Promise.all([
        getAgentHealth().catch(() => null),
        listDatasets(),
        listAgentRuns(),
      ]);
      setAgentHealth(h);
      setDatasets(ds);
      if (ds.length > 0 && !selectedDatasetId) {
        const preferred = ds.find((d) => d.id === 'ds-challenge-500') || ds[0];
        setSelectedDatasetId(preferred.id);
      }
      setRuns(r);
      if (r.length > 0 && !activeRun) {
        setActiveRun(r[0]);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    refreshInitial();
  }, []);

  useEffect(() => {
    if (!activeRun || activeRun.status !== 'completed') return;
    listAgentRunCases(activeRun.id, { q: caseQuery, limit: 100 })
      .then((res) => {
        setCases(res.cases || []);
        setTotalCases(res.total || 0);
      })
      .catch((err) => setError(err.message));
  }, [activeRun?.id, activeRun?.status, caseQuery]);

  async function handleRunAgent() {
    if (!selectedDatasetId) return;
    setError(null);
    setRunning(true);
    try {
      const created = await startAgentRun(selectedDatasetId, true);
      setActiveRun(created);
      const poll = setInterval(async () => {
        try {
          const updated = await getAgentRun(created.id);
          setActiveRun(updated);
          if (updated.status === 'completed' || updated.status === 'failed') {
            clearInterval(poll);
            setRunning(false);
            const allRuns = await listAgentRuns();
            setRuns(allRuns);
            await refreshDataContext();
          }
        } catch (err) {
          clearInterval(poll);
          setRunning(false);
          setError(err.message);
        }
      }, 1000);
    } catch (err) {
      setRunning(false);
      setError(err.message);
    }
  }

  async function handleUploadCsv(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('name', file.name);
    try {
      const created = await uploadDatasetCsv(fd);
      const ds = await listDatasets();
      setDatasets(ds);
      setSelectedDatasetId(created.id);
    } catch (err) {
      setError(err.message);
    }
  }

  const selectedDataset = datasets.find((d) => d.id === selectedDatasetId);

  return (
    <AppShell breadcrumbs={[{ label: 'Campaign Agent' }]}>
      <PageContainer
        title="Campaign Agent"
        subtitle="Execute the HackerRank Orchestrate challenge agent against SQLite evidence, campaign briefs, and local media."
        actions={
          <>
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-3.5 text-[13px] font-medium text-foreground shadow-card hover:bg-muted">
              <Upload className="h-3.5 w-3.5" />
              Upload CSV
              <input type="file" accept=".csv" onChange={handleUploadCsv} className="hidden" />
            </label>
            <button
              type="button"
              disabled={!selectedDatasetId || running}
              onClick={handleRunAgent}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground shadow-card hover:opacity-95 disabled:opacity-55"
            >
              {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
              {running ? 'Running Agent…' : 'Run Agent'}
            </button>
          </>
        }
      >
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-md border border-destructive/30 bg-red-50 px-4 py-2.5 text-[13px] text-red-700 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Top configuration & capabilities */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">
              Dataset selection &amp; validation
            </h2>
            <p className="text-[12px] text-muted-foreground">
              Select a registered challenge or uploaded CSV dataset
            </p>

            <div className="mt-3">
              <select
                value={selectedDatasetId}
                onChange={(e) => setSelectedDatasetId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-[13px] text-foreground"
              >
                {datasets.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.case_count} cases · {d.campaign_count} campaigns)
                  </option>
                ))}
              </select>
            </div>

            {selectedDataset && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-md border border-border bg-background/60 p-3">
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">
                    CASES
                  </div>
                  <div className="mt-0.5 font-heading text-[20px] font-bold tabular-nums">
                    {selectedDataset.case_count}
                  </div>
                </div>
                <div className="rounded-md border border-border bg-background/60 p-3">
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">
                    CAMPAIGNS
                  </div>
                  <div className="mt-0.5 font-heading text-[20px] font-bold tabular-nums">
                    {selectedDataset.campaign_count}
                  </div>
                </div>
                <div className="rounded-md border border-border bg-background/60 p-3">
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">
                    MEDIA ASSETS
                  </div>
                  <div className="mt-0.5 font-heading text-[20px] font-bold tabular-nums">
                    {selectedDataset.validation_summary?.media_count ?? 0}
                  </div>
                </div>
                <div className="rounded-md border border-border bg-background/60 p-3">
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">
                    VALIDATION
                  </div>
                  <div className="mt-1">
                    <StatusBadge
                      status={selectedDataset.validation_status === 'valid' ? 'Healthy' : 'Watch'}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-[15px] font-semibold text-foreground">
                Engine status
              </h2>
              <StatusBadge status={agentHealth?.status === 'ok' ? 'Connected' : 'Action required'} />
            </div>
            <div className="mt-3 space-y-2 text-[12.5px]">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Provider</span>
                <span className="font-medium text-foreground">
                  {agentHealth?.provider?.name || '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Model</span>
                <span className="font-medium text-foreground">
                  {agentHealth?.provider?.model || '—'}
                </span>
              </div>
              <p className="pt-1 text-[11.5px] text-muted-foreground">
                {agentHealth?.provider?.reason || 'Inspecting challenge agent adapter…'}
              </p>
            </div>
          </div>
        </div>

        {/* Execution runs & Download */}
        <div className="mt-4 rounded-lg border border-border bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-[15px] font-semibold text-foreground">
                Agent execution history
              </h2>
              <p className="text-[12px] text-muted-foreground">
                Select a run to inspect case decisions and download validated output.csv
              </p>
            </div>

            {activeRun?.status === 'completed' && (
              <a
                href={getOutputCsvDownloadUrl(activeRun.id)}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3.5 text-[13px] font-medium text-foreground shadow-card hover:bg-muted"
              >
                <Download className="h-3.5 w-3.5" />
                Download output.csv
              </a>
            )}
          </div>

          {runs.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={Bot}
                title="No agent runs yet"
                description="Select a dataset above and click Run Agent to generate output.csv."
              />
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {runs.slice(0, 6).map((r) => {
                const selected = activeRun?.id === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setActiveRun(r)}
                    className={`rounded-md border px-3 py-2 text-left text-[12px] transition-colors ${
                      selected
                        ? 'border-primary bg-secondary/60'
                        : 'border-border bg-background/50 hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-foreground">
                      <span>{r.id}</span>
                      <StatusBadge
                        status={
                          r.status === 'completed'
                            ? 'Completed'
                            : r.status === 'running'
                            ? 'Running'
                            : 'Invalid comparison'
                        }
                      />
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      {r.dataset_name || r.dataset_id} · {r.completed_cases}/{r.total_cases} cases
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Case decisions table */}
        {activeRun?.status === 'completed' && (
          <div className="mt-4 rounded-lg border border-border bg-card p-5 shadow-card">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Case decisions ({totalCases})
                </h2>
                <p className="text-[12px] text-muted-foreground">
                  Click any row to inspect allocations, evidence references, comparisons, and rationale
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={caseQuery}
                  onChange={(e) => setCaseQuery(e.target.value)}
                  placeholder="Filter by case_id or campaign..."
                  className="h-8 w-full rounded-md border border-input bg-background pl-8 pr-3 text-[12.5px]"
                />
              </div>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-border text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    <th className="py-2 pr-3">Case ID</th>
                    <th className="py-2 px-3">Campaign</th>
                    <th className="py-2 px-3 text-right">Allocations</th>
                    <th className="py-2 px-3 text-right">Unallocated</th>
                    <th className="py-2 px-3 text-right">Evidence refs</th>
                    <th className="py-2 pl-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {cases.map((c) => (
                    <tr
                      key={c.case_id}
                      onClick={() => setSelectedCase(c)}
                      className="cursor-pointer hover:bg-muted/40"
                    >
                      <td className="py-2.5 pr-3 font-mono text-[12px] font-semibold text-primary">
                        {c.case_id}
                      </td>
                      <td className="py-2.5 px-3 text-foreground">{c.campaign_id}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        {c.allocations.length}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        ${Number(c.unallocated_budget_usd).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        {c.evidence_refs.length}
                      </td>
                      <td className="py-2.5 pl-3">
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Completed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Case Detail Modal */}
        <ModalDialog
          open={Boolean(selectedCase)}
          onClose={() => setSelectedCase(null)}
          title={selectedCase ? `Case ${selectedCase.case_id}` : ''}
          subtitle={selectedCase ? `Campaign ${selectedCase.campaign_id}` : ''}
          maxWidth="max-w-2xl"
          footer={
            <button
              type="button"
              onClick={() => setSelectedCase(null)}
              className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium"
            >
              Close
            </button>
          }
        >
          {selectedCase && (
            <div className="space-y-4 text-[12.5px]">
              <div>
                <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  RATIONALE
                </div>
                <p className="rounded-md border border-border bg-muted/40 p-3 text-foreground">
                  {selectedCase.rationale}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-md border border-border p-3">
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">
                    ALLOCATIONS ({selectedCase.allocations.length})
                  </div>
                  <pre className="mt-1 max-h-40 overflow-auto font-mono text-[11px] text-foreground">
                    {JSON.stringify(selectedCase.allocations, null, 2)}
                  </pre>
                </div>
                <div className="rounded-md border border-border p-3">
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">
                    UNALLOCATED BUDGET
                  </div>
                  <div className="mt-1 font-heading text-[20px] font-bold tabular-nums">
                    ${Number(selectedCase.unallocated_budget_usd).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="rounded-md border border-border p-3">
                <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">
                  CREATIVE RECOMMENDATIONS ({selectedCase.creative_recommendations.length})
                </div>
                <pre className="mt-1 max-h-36 overflow-auto font-mono text-[11px] text-foreground">
                  {JSON.stringify(selectedCase.creative_recommendations, null, 2)}
                </pre>
              </div>

              <div className="rounded-md border border-border p-3">
                <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">
                  EVIDENCE REFERENCES ({selectedCase.evidence_refs.length})
                </div>
                <pre className="mt-1 max-h-36 overflow-auto font-mono text-[11px] text-foreground">
                  {JSON.stringify(selectedCase.evidence_refs, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
