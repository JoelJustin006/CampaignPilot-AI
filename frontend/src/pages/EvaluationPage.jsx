import { useEffect, useState } from 'react';
import { ShieldCheck, Play, FileText, Loader2, AlertCircle } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { FilterPills } from '../components/ui/FilterPills';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { EmptyState } from '../components/ui/EmptyState';
import {
  listAgentRuns,
  listEvaluationRuns,
  startEvaluationRun,
  getEvaluationRun,
  getEvaluationReport,
} from '../services/api';
import { useDataContext } from '../context/DataContext';

export function EvaluationPage() {
  const { refreshDataContext } = useDataContext();
  const [agentRuns, setAgentRuns] = useState([]);
  const [selectedAgentRunId, setSelectedAgentRunId] = useState('');
  const [evalRuns, setEvalRuns] = useState([]);
  const [activeEval, setActiveEval] = useState(null);
  const [verdictFilter, setVerdictFilter] = useState('All');
  const [running, setRunning] = useState(false);
  const [reportModal, setReportModal] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([listAgentRuns(), listEvaluationRuns()])
      .then(([aRuns, eRuns]) => {
        const completed = aRuns.filter((r) => r.status === 'completed');
        setAgentRuns(completed);
        if (completed.length > 0) setSelectedAgentRunId(completed[0].id);
        setEvalRuns(eRuns);
        if (eRuns.length > 0) loadEvalDetail(eRuns[0].id, '');
      })
      .catch((err) => setError(err.message));
  }, []);

  async function loadEvalDetail(evalId, verdict) {
    try {
      const detail = await getEvaluationRun(evalId, verdict === 'All' ? '' : verdict);
      setActiveEval(detail);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRunEval() {
    if (!selectedAgentRunId) return;
    setError(null);
    setRunning(true);
    try {
      const created = await startEvaluationRun(selectedAgentRunId, true);
      const poll = setInterval(async () => {
        try {
          const detail = await getEvaluationRun(created.id);
          setActiveEval(detail);
          if (detail.status === 'completed' || detail.status === 'failed') {
            clearInterval(poll);
            setRunning(false);
            setEvalRuns(await listEvaluationRuns());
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

  async function handleOpenReport() {
    if (!activeEval) return;
    try {
      const rep = await getEvaluationReport(activeEval.id);
      setReportModal(rep.markdown);
    } catch (err) {
      setError(err.message);
    }
  }

  const summary = activeEval?.summary || {};

  return (
    <AppShell breadcrumbs={[{ label: 'Evaluation Center' }]}>
      <PageContainer
        title="Evaluation Center"
        subtitle="Independent audit of evidence retrieval, as_of cutoff compliance, variant comparisons, budget constraints, and output.csv schema."
        actions={
          <button
            type="button"
            disabled={!selectedAgentRunId || running}
            onClick={handleRunEval}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground shadow-card hover:opacity-95 disabled:opacity-55"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Evaluating…' : 'Run Evaluation'}
          </button>
        }
      >
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-md border border-destructive/30 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Select Agent Run */}
        <div className="rounded-lg border border-border bg-card p-4 shadow-card">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <label className="mb-1 block text-[12px] font-medium text-muted-foreground">
                Completed Agent Run to Evaluate
              </label>
              <select
                value={selectedAgentRunId}
                onChange={(e) => setSelectedAgentRunId(e.target.value)}
                className="h-9 w-full max-w-md rounded-md border border-input bg-background px-3 text-[13px]"
              >
                {agentRuns.length === 0 ? (
                  <option value="">No completed agent runs — run the Campaign Agent first</option>
                ) : (
                  agentRuns.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.id} · {r.dataset_name || r.dataset_id} ({r.completed_cases} cases)
                    </option>
                  ))
                )}
              </select>
            </div>

            {activeEval?.status === 'completed' && (
              <button
                type="button"
                onClick={handleOpenReport}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3.5 text-[13px] font-medium hover:bg-muted"
              >
                <FileText className="h-3.5 w-3.5" />
                View evaluation.md
              </button>
            )}
          </div>
        </div>

        {/* Summary KPIs */}
        {activeEval ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-5">
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">Total evaluated</div>
                <div className="mt-1 font-heading text-[24px] font-bold tabular-nums">
                  {activeEval.total_cases}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">Passed checks</div>
                <div className="mt-1 font-heading text-[24px] font-bold text-emerald-600 tabular-nums">
                  {activeEval.passed_cases}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">Failed checks</div>
                <div className="mt-1 font-heading text-[24px] font-bold text-red-600 tabular-nums">
                  {activeEval.failed_cases}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">Evidence / Decision</div>
                <div className="mt-1 font-heading text-[20px] font-bold tabular-nums">
                  {summary.evidence_passed ?? activeEval.passed_cases} / {summary.decision_passed ?? activeEval.passed_cases}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">CSV Schema</div>
                <div className="mt-1.5">
                  <StatusBadge status={summary.schema_valid ? 'Healthy' : 'Violated'} />
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-border bg-card p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Case verdicts
                </h2>
                <FilterPills
                  value={verdictFilter}
                  onChange={(v) => {
                    setVerdictFilter(v);
                    loadEvalDetail(activeEval.id, v);
                  }}
                  options={['All', 'PASS', 'FAIL']}
                />
              </div>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-border text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      <th className="py-2 pr-3">Case ID</th>
                      <th className="py-2 px-3">Verdict</th>
                      <th className="py-2 px-3">Evidence</th>
                      <th className="py-2 px-3">Reasoning</th>
                      <th className="py-2 px-3">Decision</th>
                      <th className="py-2 pl-3">Explanation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {(activeEval.cases || []).map((c) => (
                      <tr key={c.case_id} className="hover:bg-muted/40">
                        <td className="py-2.5 pr-3 font-mono font-semibold">{c.case_id}</td>
                        <td className="py-2.5 px-3">
                          <StatusBadge status={c.verdict === 'PASS' ? 'Healthy' : 'Violated'} />
                        </td>
                        <td className="py-2.5 px-3">{c.evidence_ok ? 'PASS' : 'FAIL'}</td>
                        <td className="py-2.5 px-3">{c.reasoning_ok ? 'PASS' : 'FAIL'}</td>
                        <td className="py-2.5 px-3">{c.decision_ok ? 'PASS' : 'FAIL'}</td>
                        <td className="py-2.5 pl-3 text-muted-foreground">{c.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="mt-4">
            <EmptyState
              icon={ShieldCheck}
              title="No evaluation runs yet"
              description="Run the Campaign Agent first, then click Run Evaluation to independently audit all cases."
            />
          </div>
        )}

        <ModalDialog
          open={Boolean(reportModal)}
          onClose={() => setReportModal(null)}
          title="Evaluation Report (evaluation.md)"
          maxWidth="max-w-3xl"
          footer={
            <button
              type="button"
              onClick={() => setReportModal(null)}
              className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium"
            >
              Close
            </button>
          }
        >
          <pre className="max-h-[60vh] overflow-auto whitespace-pre-wrap font-mono text-[11.5px] text-foreground">
            {reportModal}
          </pre>
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
