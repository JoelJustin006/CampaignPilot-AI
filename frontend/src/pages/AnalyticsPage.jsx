import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { LiveContextBanner } from '../components/common/LiveContextBanner';
import { KpiCard } from '../components/ui/KpiCard';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { useLiveQuery } from '../hooks/useLiveData';
import { fetchAnalytics, fetchCampaigns } from '../services/campaignDataService';

export function AnalyticsPage() {
  const { data: an, loading, error } = useLiveQuery(fetchAnalytics);
  const { data: camps } = useLiveQuery(fetchCampaigns);

  const hist = an?.historical_delivery || {};
  const daily = an?.daily_series || [];
  const platforms = an?.platforms || [];
  const campaigns = camps?.campaigns || [];

  return (
    <AppShell breadcrumbs={[{ label: 'Analytics' }]}>
      <PageContainer
        title="Analytics"
        subtitle="Measured historical delivery telemetry from delivery_report.sqlite and persisted agent-run allocations."
      >
        <LiveContextBanner provenance="delivery_report.sqlite + case_scopes.sqlite + Agent Run" />

        {error && (
          <div className="mb-4 rounded-md border border-destructive/30 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiCard
                title="Historical Spend (Measured)"
                value={`$${(hist.total_spend_usd ?? 0).toLocaleString()}`}
                subtitle={`${(hist.total_impressions ?? 0).toLocaleString()} impressions`}
              />
              <KpiCard
                title="Historical Clicks (Measured)"
                value={(hist.total_clicks ?? 0).toLocaleString()}
                subtitle={hist.ctr_pct !== null ? `CTR ${hist.ctr_pct}%` : 'Unavailable'}
              />
              <KpiCard
                title="Allocated Budget (Agent)"
                value={an?.allocated_budget_usd != null ? `$${an.allocated_budget_usd.toLocaleString()}` : 'Unavailable'}
                subtitle={`${an?.cases_with_allocations ?? 0} funded cases`}
              />
              <KpiCard
                title="Unallocated Budget"
                value={an?.unallocated_budget_usd != null ? `$${an.unallocated_budget_usd.toLocaleString()}` : 'Unavailable'}
                subtitle={`${an?.cases_fully_unallocated ?? 0} unallocated cases`}
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Daily delivery spend &amp; clicks (Measured)
                </h2>
                <p className="text-[12px] text-muted-foreground">
                  Grouped by actual delivery_date — no synthetic interpolation
                </p>
                {daily.length > 0 ? (
                  <div className="mt-4 h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={daily} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                        <YAxis tickFormatter={(v) => `$${v}`} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="spend" name="Spend ($)" stroke="hsl(var(--chart-1))" fill="hsl(var(--chart-1))" fillOpacity={0.14} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="mt-4">
                    <EmptyState title="No dated observations" description="No delivery_date rows found in delivery_report.sqlite." />
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-border bg-card p-5 shadow-card">
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Scope coverage by platform
                </h2>
                <p className="text-[12px] text-muted-foreground">From case_scopes.sqlite</p>
                <div className="mt-4 space-y-3">
                  {platforms.map((p) => (
                    <div key={p.platform} className="flex items-center justify-between text-[12.5px]">
                      <span className="font-medium text-foreground">{p.platform}</span>
                      <span className="tabular-nums text-muted-foreground">
                        <strong className="text-foreground">{p.eligible_count}</strong> / {p.scope_count} eligible
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-border bg-card p-5 shadow-card overflow-x-auto">
              <h2 className="font-heading text-[15px] font-semibold text-foreground">
                Campaign breakdown ({campaigns.length})
              </h2>
              <table className="mt-3 w-full border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-border text-[10.5px] font-semibold uppercase text-muted-foreground">
                    <th className="py-2 pr-3">Campaign</th>
                    <th className="py-2 px-3 text-right">Deliveries</th>
                    <th className="py-2 px-3 text-right">Hist. Spend</th>
                    <th className="py-2 px-3 text-right">Impressions</th>
                    <th className="py-2 pl-3 text-right">Allocated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {campaigns.slice(0, 15).map((c) => (
                    <tr key={c.campaign_id} className="hover:bg-muted/40">
                      <td className="py-2 pr-3 font-medium">{c.campaign_name}</td>
                      <td className="py-2 px-3 text-right tabular-nums">{c.delivery_count}</td>
                      <td className="py-2 px-3 text-right tabular-nums">${c.historical_spend_usd.toLocaleString()}</td>
                      <td className="py-2 px-3 text-right tabular-nums">{c.historical_impressions.toLocaleString()}</td>
                      <td className="py-2 pl-3 text-right tabular-nums">
                        {c.allocated_usd !== null ? `$${c.allocated_usd.toLocaleString()}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </PageContainer>
    </AppShell>
  );
}
