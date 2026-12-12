import { Download } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { LiveContextBanner } from '../components/common/LiveContextBanner';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { useLiveQuery } from '../hooks/useLiveData';
import { fetchOperationalReport } from '../services/campaignDataService';
import { getOutputCsvDownloadUrl } from '../services/api';

export function ReportsPage() {
  const { data, loading, error } = useLiveQuery(fetchOperationalReport);

  const run = data?.agent_run;
  const ev = data?.evaluation_run;
  const an = data?.analytics || {};
  const camps = data?.campaigns_summary || [];

  return (
    <AppShell breadcrumbs={[{ label: 'Reports' }]}>
      <PageContainer
        title="Reports"
        subtitle="Operational report generated from persisted agent-run decisions and independent evaluator verdicts."
        actions={
          run?.id ? (
            <a
              href={getOutputCsvDownloadUrl(run.id)}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground shadow-card hover:opacity-95"
            >
              <Download className="h-3.5 w-3.5" />
              Export output.csv
            </a>
          ) : null
        }
      >
        <LiveContextBanner provenance={run ? `Run ${run.id}` : 'Dataset summary only'} />

        {error && (
          <div className="mb-4 rounded-md border border-destructive/30 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : data && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-card p-5 shadow-card">
              <h2 className="font-heading text-[16px] font-semibold text-foreground">
                {data.dataset?.name} — Operational Run Report
              </h2>
              <p className="text-[12px] text-muted-foreground">
                Agent Run: {run ? `${run.id} (${run.status})` : 'None'} · Evaluation: {ev ? `${ev.id} (${ev.passed_cases}/${ev.total_cases} PASS)` : 'Not evaluated'}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-md border border-border p-3">
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">CASES</div>
                  <div className="mt-1 font-heading text-[18px] font-bold tabular-nums">{an.total_cases ?? 0}</div>
                </div>
                <div className="rounded-md border border-border p-3">
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">ALLOCATED</div>
                  <div className="mt-1 font-heading text-[18px] font-bold tabular-nums">
                    {an.allocated_budget_usd != null ? `$${an.allocated_budget_usd.toLocaleString()}` : '—'}
                  </div>
                </div>
                <div className="rounded-md border border-border p-3">
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">UNALLOCATED</div>
                  <div className="mt-1 font-heading text-[18px] font-bold tabular-nums">
                    {an.unallocated_budget_usd != null ? `$${an.unallocated_budget_usd.toLocaleString()}` : '—'}
                  </div>
                </div>
                <div className="rounded-md border border-border p-3">
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">EVIDENCE REFS</div>
                  <div className="mt-1 font-heading text-[18px] font-bold tabular-nums">
                    {an.total_evidence_refs != null ? an.total_evidence_refs.toLocaleString() : '—'}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-5 shadow-card overflow-x-auto">
              <h3 className="font-heading text-[14.5px] font-semibold text-foreground mb-3">
                Campaign Allocation Summary ({camps.length})
              </h3>
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase text-muted-foreground">
                    <th className="py-2">Campaign</th>
                    <th className="py-2 text-right">Cases</th>
                    <th className="py-2 text-right">Request Budget</th>
                    <th className="py-2 text-right">Allocated</th>
                    <th className="py-2 text-right">Unallocated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {camps.map((c) => (
                    <tr key={c.campaign_id}>
                      <td className="py-2 font-medium">{c.campaign_name}</td>
                      <td className="py-2 text-right tabular-nums">{c.case_count}</td>
                      <td className="py-2 text-right tabular-nums">${(c.total_request_budget_usd || 0).toLocaleString()}</td>
                      <td className="py-2 text-right tabular-nums">{c.allocated_usd !== null ? `$${c.allocated_usd.toLocaleString()}` : '—'}</td>
                      <td className="py-2 text-right tabular-nums">{c.unallocated_usd !== null ? `$${c.unallocated_usd.toLocaleString()}` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-lg border border-border bg-card p-5 shadow-card">
              <h3 className="font-heading text-[14.5px] font-semibold text-foreground">Known limitations</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-[12.5px] text-muted-foreground">
                {(data.limitations || []).map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}
