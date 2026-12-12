import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { LiveContextBanner } from '../components/common/LiveContextBanner';
import { StatusBadge } from '../components/ui/StatusBadge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { useLiveQuery } from '../hooks/useLiveData';
import { fetchAnalytics, fetchCampaigns } from '../services/campaignDataService';
import { useDataContext } from '../context/DataContext';

export function BudgetOptimizerPage() {
  const { selectedRunId } = useDataContext();
  const { data: an, loading: l1, error } = useLiveQuery(fetchAnalytics);
  const { data: campData, loading: l2 } = useLiveQuery(fetchCampaigns);

  const loading = l1 || l2;
  const campaigns = campData?.campaigns || [];
  const totalBudget = an?.total_request_budget_usd ?? 0;
  const allocated = an?.allocated_budget_usd;
  const unallocated = an?.unallocated_budget_usd;

  return (
    <AppShell breadcrumbs={[{ label: 'Budget Optimizer' }]}>
      <PageContainer
        title="Budget Optimizer"
        subtitle="Reconciled campaign budget allocations and unallocated spend from persisted agent-run decisions."
      >
        <LiveContextBanner provenance={selectedRunId ? `Agent Run ${selectedRunId}` : 'No agent run'} />

        {error && (
          <div className="mb-4 rounded-md border border-destructive/30 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : !selectedRunId ? (
          <EmptyState
            title="No completed agent run"
            description="Run the Campaign Agent to compute evidence-backed budget allocations and unallocated spend."
            action={
              <Link to="/agent" className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-[13px] font-medium text-primary-foreground">
                Open Campaign Agent
              </Link>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">Total Request Budget</div>
                <div className="mt-1 font-heading text-[24px] font-bold tabular-nums">
                  ${totalBudget.toLocaleString()}
                </div>
                <div className="text-[11.5px] text-muted-foreground">{an?.total_cases ?? 0} cases</div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">Allocated by Agent</div>
                <div className="mt-1 font-heading text-[24px] font-bold text-emerald-600 tabular-nums">
                  ${(allocated ?? 0).toLocaleString()}
                </div>
                <div className="text-[11.5px] text-muted-foreground">{an?.cases_with_allocations ?? 0} funded cases</div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">Unallocated Budget</div>
                <div className="mt-1 font-heading text-[24px] font-bold tabular-nums">
                  ${(unallocated ?? 0).toLocaleString()}
                </div>
                <div className="text-[11.5px] text-muted-foreground">
                  {an?.cases_fully_unallocated ?? 0} unallocated cases (unsupported/constrained)
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-border bg-card p-5 shadow-card overflow-x-auto">
              <h2 className="font-heading text-[15px] font-semibold text-foreground">
                Campaign budget reconciliation ({campaigns.length} campaigns)
              </h2>
              <p className="text-[12px] text-muted-foreground">
                Sum of allocated + unallocated equals request budget per campaign
              </p>

              <table className="mt-3 w-full border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-border text-[10.5px] font-semibold uppercase text-muted-foreground">
                    <th className="py-2 pr-3">Campaign</th>
                    <th className="py-2 px-3 text-right">Cases</th>
                    <th className="py-2 px-3 text-right">Request Budget</th>
                    <th className="py-2 px-3 text-right">Allocated</th>
                    <th className="py-2 px-3 text-right">Unallocated</th>
                    <th className="py-2 pl-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {campaigns.map((c) => (
                    <tr key={c.campaign_id} className="hover:bg-muted/40">
                      <td className="py-2.5 pr-3">
                        <Link to={`/campaigns/${c.campaign_id}`} className="font-medium text-foreground hover:text-primary">
                          {c.campaign_name}
                        </Link>
                        <div className="text-[11px] text-muted-foreground">{c.campaign_id} · {c.primary_objective || '—'}</div>
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">{c.case_count}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">${(c.total_request_budget_usd || 0).toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right font-semibold tabular-nums text-emerald-600">
                        ${(c.allocated_usd ?? 0).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        ${(c.unallocated_usd ?? 0).toLocaleString()}
                      </td>
                      <td className="py-2.5 pl-3">
                        <StatusBadge status={c.allocated_usd > 0 ? 'Healthy' : 'Watch'} />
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
