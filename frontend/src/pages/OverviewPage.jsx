import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Bot, Megaphone, Gauge, Activity, Download } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { LiveContextBanner } from '../components/common/LiveContextBanner';
import { KpiCard } from '../components/ui/KpiCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { useLiveQuery } from '../hooks/useLiveData';
import { useDataContext } from '../context/DataContext';
import { fetchAnalytics, fetchCampaigns, fetchRecommendations } from '../services/campaignDataService';
import { getOutputCsvDownloadUrl } from '../services/api';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export function OverviewPage() {
  const navigate = useNavigate();
  const { selectedRunId, agentRuns } = useDataContext();
  const { data: analytics, loading: loadingAn, error: errAn } = useLiveQuery(fetchAnalytics);
  const { data: campData, loading: loadingCamps } = useLiveQuery(fetchCampaigns);
  const { data: recData } = useLiveQuery(fetchRecommendations);

  const loading = loadingAn || loadingCamps;
  const campaigns = campData?.campaigns || [];
  const topCampaigns = [...campaigns]
    .sort((a, b) => (b.historical_spend_usd || 0) - (a.historical_spend_usd || 0))
    .slice(0, 6);
  const topRecs = (recData?.recommendations || []).slice(0, 4);

  const allocated = analytics?.allocated_budget_usd;
  const unallocated = analytics?.unallocated_budget_usd;
  const totalReqBudget = analytics?.total_request_budget_usd || 0;
  const utilPct =
    allocated !== null && allocated !== undefined && totalReqBudget > 0
      ? ((allocated / totalReqBudget) * 100).toFixed(1)
      : null;

  return (
    <AppShell breadcrumbs={[{ label: 'Overview' }]}>
      <PageContainer
        title="Overview"
        subtitle="Live campaign intelligence, historical delivery telemetry, and persisted agent budget decisions."
        actions={
          selectedRunId ? (
            <a
              href={getOutputCsvDownloadUrl(selectedRunId)}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3.5 text-[13px] font-medium text-foreground shadow-card hover:bg-muted"
            >
              <Download className="h-3.5 w-3.5" />
              Export output.csv
            </a>
          ) : (
            <Link
              to="/agent"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground shadow-card hover:opacity-95"
            >
              <Bot className="h-3.5 w-3.5" />
              Run Campaign Agent
            </Link>
          )
        }
      >
        <LiveContextBanner provenance={campData?.provenance || 'SQLite + Agent Run'} />

        {errAn && (
          <div className="mb-4 rounded-md border border-destructive/30 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
            {errAn}
          </div>
        )}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiCard
                title="Campaign Briefs"
                value={String(campData?.total_campaigns ?? 0)}
                subtitle={`${analytics?.total_cases ?? 0} marketing requests`}
              />
              <KpiCard
                title="Allocated Budget"
                value={allocated !== null && allocated !== undefined ? `$${allocated.toLocaleString()}` : 'Unavailable'}
                subtitle={selectedRunId ? `Run ${selectedRunId}` : 'Run agent to compute'}
              />
              <KpiCard
                title="Unallocated Budget"
                value={unallocated !== null && unallocated !== undefined ? `$${unallocated.toLocaleString()}` : 'Unavailable'}
                subtitle="Unsupported or constrained spend"
              />
              <KpiCard
                title="Historical Spend (Measured)"
                value={`$${(analytics?.historical_delivery?.total_spend_usd ?? 0).toLocaleString()}`}
                subtitle={`${(analytics?.historical_delivery?.total_impressions ?? 0).toLocaleString()} impressions · CTR ${analytics?.historical_delivery?.ctr_pct ?? 0}%`}
              />
            </div>

            {/* Secondary strip */}
            <div className="mt-4 grid grid-cols-1 divide-y divide-border rounded-lg border border-border bg-card shadow-card md:grid-cols-3 md:divide-x md:divide-y-0">
              <div className="flex items-center gap-3 px-4 py-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <Megaphone className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[12px] text-muted-foreground">Processed Cases</div>
                  <div className="font-heading text-[18px] font-bold text-foreground tabular-nums">
                    {analytics?.completed_cases ?? 0} / {analytics?.total_cases ?? 0}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 px-4 py-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <Gauge className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] text-muted-foreground">Budget Allocation Ratio</div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-heading text-[18px] font-bold text-foreground tabular-nums">
                      {utilPct !== null ? `${utilPct}%` : '—'}
                    </span>
                    <span className="truncate text-[12px] text-muted-foreground tabular-nums">
                      of ${totalReqBudget.toLocaleString()} request budget
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 px-4 py-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <Activity className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[12px] text-muted-foreground">Evidence References</div>
                  <div className="font-heading text-[18px] font-bold text-foreground tabular-nums">
                    {analytics?.total_evidence_refs !== null && analytics?.total_evidence_refs !== undefined
                      ? analytics.total_evidence_refs.toLocaleString()
                      : '—'}
                  </div>
                </div>
              </div>
            </div>

            {!selectedRunId && (
              <div className="mt-4">
                <EmptyState
                  icon={Bot}
                  title="No completed agent run selected"
                  description="Run the Campaign Agent to populate allocations, recommendations, and evaluation verdicts for this dataset."
                  action={
                    <Link
                      to="/agent"
                      className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-[13px] font-medium text-primary-foreground"
                    >
                      Go to Campaign Agent
                    </Link>
                  }
                />
              </div>
            )}

            {/* Historical daily spend chart + Recent runs */}
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Measured historical delivery spend
                </h2>
                <p className="text-[12px] text-muted-foreground">
                  Aggregated by actual delivery_date from delivery_report.sqlite
                </p>
                {analytics?.daily_series?.length > 0 ? (
                  <div className="mt-4 h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.daily_series} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                        <YAxis tickFormatter={(v) => `$${v}`} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="spend" name="Spend ($)" stroke="hsl(var(--chart-1))" fill="hsl(var(--chart-1))" fillOpacity={0.14} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="mt-4 text-[12.5px] text-muted-foreground">No dated delivery records available.</div>
                )}
              </div>

              <div className="rounded-lg border border-border bg-card p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-[15px] font-semibold text-foreground">
                    Recent agent runs
                  </h2>
                  <Link to="/agent" className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
                    Open <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="mt-3 space-y-2.5">
                  {agentRuns.slice(0, 5).map((r) => (
                    <div key={r.id} className="rounded-md border border-border p-2.5 text-[12px]">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-semibold text-foreground">{r.id}</span>
                        <StatusBadge status={r.status === 'completed' ? 'Completed' : r.status === 'running' ? 'Running' : 'Invalid comparison'} />
                      </div>
                      <div className="mt-1 text-[11px] text-muted-foreground">
                        {r.completed_cases}/{r.total_cases} cases · {r.dataset_name || r.dataset_id}
                      </div>
                    </div>
                  ))}
                  {agentRuns.length === 0 && (
                    <p className="text-[12.5px] text-muted-foreground">No agent runs recorded yet.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Campaign decision summaries + Recommendations */}
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h2 className="font-heading text-[15px] font-semibold text-foreground">
                      Campaign decision summaries
                    </h2>
                    <p className="text-[12px] text-muted-foreground">Top campaigns by historical delivery spend</p>
                  </div>
                  <Link to="/campaigns" className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
                    All {campaigns.length} campaigns <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[12.5px]">
                    <thead>
                      <tr className="border-b border-border text-[10.5px] font-semibold uppercase text-muted-foreground">
                        <th className="py-2 pr-3">Campaign</th>
                        <th className="py-2 px-3 text-right">Cases</th>
                        <th className="py-2 px-3 text-right">Hist. Spend</th>
                        <th className="py-2 px-3 text-right">Allocated</th>
                        <th className="py-2 pl-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {topCampaigns.map((c) => (
                        <tr key={c.campaign_id} onClick={() => navigate(`/campaigns/${c.campaign_id}`)} className="cursor-pointer hover:bg-muted/50">
                          <td className="py-2.5 pr-3">
                            <div className="font-medium text-foreground">{c.campaign_name}</div>
                            <div className="text-[11px] text-muted-foreground">{c.campaign_id} · {c.primary_objective || '—'}</div>
                          </td>
                          <td className="py-2.5 px-3 text-right tabular-nums">{c.case_count}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums">${c.historical_spend_usd.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right tabular-nums">
                            {c.allocated_usd !== null ? `$${c.allocated_usd.toLocaleString()}` : '—'}
                          </td>
                          <td className="py-2.5 pl-3">
                            <StatusBadge status={c.decision_status === 'Evaluated' ? 'Completed' : 'Learning'} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-card p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-[15px] font-semibold text-foreground">
                    Persisted recommendations
                  </h2>
                  <Link to="/recommendations" className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
                    View all <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="mt-3 space-y-2.5">
                  {topRecs.map((r) => (
                    <div key={r.id} className="rounded-md border border-border p-3 text-[12px]">
                      <div className="flex justify-between text-[11px] text-muted-foreground">
                        <span className="font-semibold text-primary">{r.type}</span>
                        <span>{r.case_id}</span>
                      </div>
                      <div className="mt-1 font-medium text-foreground">{r.recommendation}</div>
                    </div>
                  ))}
                  {topRecs.length === 0 && (
                    <p className="text-[12.5px] text-muted-foreground">Run the agent to generate persisted recommendations.</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </PageContainer>
    </AppShell>
  );
}
