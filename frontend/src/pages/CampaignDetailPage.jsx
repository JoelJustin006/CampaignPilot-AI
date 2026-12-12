import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { LiveContextBanner } from '../components/common/LiveContextBanner';
import { StatusBadge } from '../components/ui/StatusBadge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { useLiveQuery } from '../hooks/useLiveData';
import { fetchCampaignDetail } from '../services/campaignDataService';

const TABS = [
  'Overview',
  'Performance',
  'Ads & creatives',
  'Cases & requests',
  'Experiments',
  'Budget',
  'Recommendations',
];

export function CampaignDetailPage() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('Overview');
  const { data, loading, error } = useLiveQuery(
    ({ datasetId, runId, signal }) =>
      fetchCampaignDetail(id, { datasetId, runId, signal }),
    [id]
  );

  const brief = data?.brief;
  const title = brief?.campaign_name || id;

  return (
    <AppShell breadcrumbs={[{ label: 'Campaigns', to: '/campaigns' }, { label: title }]}>
      <PageContainer>
        <LiveContextBanner provenance="Campaign Brief + SQLite + Agent Run" />

        <Link
          to="/campaigns"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All campaigns
        </Link>

        {error && (
          <div className="mt-4 rounded-md border border-destructive/30 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-4">
            <LoadingSkeleton rows={4} />
          </div>
        ) : data && (
          <>
            <div className="mt-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-heading text-[24px] font-bold tracking-[-0.03em] text-foreground">
                  {title}
                </h1>
                <StatusBadge status={data.run_id ? 'Completed' : 'Learning'} />
              </div>
              <p className="mt-1 text-[12.5px] text-muted-foreground">
                {data.campaign_id} · Brief: {brief?.brief_file || 'Unavailable'} · {data.case_count} marketing requests · {data.ads?.length || 0} ads
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 divide-y divide-border rounded-lg border border-border bg-card shadow-card md:grid-cols-4 md:divide-x md:divide-y-0">
              <div className="p-4">
                <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">REQUEST BUDGET</div>
                <div className="mt-1 font-heading text-[22px] font-bold tabular-nums">
                  ${(data.total_request_budget_usd || 0).toLocaleString()}
                </div>
              </div>
              <div className="p-4">
                <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">ALLOCATED</div>
                <div className="mt-1 font-heading text-[22px] font-bold tabular-nums">
                  {data.allocated_usd !== null ? `$${data.allocated_usd.toLocaleString()}` : 'Unavailable'}
                </div>
              </div>
              <div className="p-4">
                <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">UNALLOCATED</div>
                <div className="mt-1 font-heading text-[22px] font-bold tabular-nums">
                  {data.unallocated_usd !== null ? `$${data.unallocated_usd.toLocaleString()}` : 'Unavailable'}
                </div>
              </div>
              <div className="p-4">
                <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">EVIDENCE REFS</div>
                <div className="mt-1 font-heading text-[22px] font-bold tabular-nums">
                  {data.evidence_refs?.length ?? 0}
                </div>
              </div>
            </div>

            {/* 7 Tabs */}
            <div className="mt-6 flex items-center gap-6 overflow-x-auto border-b border-border">
              {TABS.map((tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab)}
                    className={`whitespace-nowrap border-b-2 pb-2.5 text-[13px] font-medium transition-colors ${
                      active ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              {activeTab === 'Overview' && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="rounded-lg border border-border bg-card p-5 shadow-card">
                    <h2 className="font-heading text-[15px] font-semibold text-foreground">Campaign brief</h2>
                    <pre className="mt-3 whitespace-pre-wrap font-sans text-[12.5px] leading-relaxed text-muted-foreground">
                      {brief?.markdown || 'No markdown brief found.'}
                    </pre>
                  </div>
                  <div className="rounded-lg border border-border bg-card p-5 shadow-card">
                    <h2 className="font-heading text-[15px] font-semibold text-foreground">Data limitations &amp; provenance</h2>
                    <ul className="mt-3 list-disc space-y-2 pl-4 text-[12.5px] text-muted-foreground">
                      {(data.limitations || []).map((l) => (
                        <li key={l}>{l}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'Performance' && (
                <div className="rounded-lg border border-border bg-card p-5 shadow-card overflow-x-auto">
                  <h2 className="font-heading text-[15px] font-semibold text-foreground mb-3">
                    Historical delivery records ({data.deliveries?.length || 0})
                  </h2>
                  <table className="w-full text-left text-[12px]">
                    <thead>
                      <tr className="border-b border-border text-[10px] uppercase text-muted-foreground">
                        <th className="py-2">Delivery ID</th>
                        <th className="py-2">Ad ID</th>
                        <th className="py-2">Date</th>
                        <th className="py-2 text-right">Impressions</th>
                        <th className="py-2 text-right">Clicks</th>
                        <th className="py-2 text-right">Spend</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {(data.deliveries || []).map((d) => (
                        <tr key={d.delivery_id}>
                          <td className="py-2 font-mono">{d.delivery_id}</td>
                          <td className="py-2 font-mono">{d.ad_id}</td>
                          <td className="py-2">{d.delivery_date}</td>
                          <td className="py-2 text-right tabular-nums">{d.impressions}</td>
                          <td className="py-2 text-right tabular-nums">{d.clicks}</td>
                          <td className="py-2 text-right tabular-nums">${d.spend_usd}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'Ads & creatives' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {(data.ads || []).map((ad) => (
                    <div key={ad.ad_id} className="rounded-lg border border-border bg-card p-4 shadow-card">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[12.5px] font-semibold text-primary">{ad.ad_id}</span>
                        <StatusBadge status={ad.ad_source === 'client' ? 'Active' : 'Paused'} />
                      </div>
                      <p className="mt-2 text-[12.5px] text-foreground">{ad.ad_copy || 'No ad copy'}</p>
                      <div className="mt-2 text-[11.5px] text-muted-foreground">
                        CTA: {ad.cta || '—'} · Media: {ad.media_path || 'text_only'}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'Cases & requests' && (
                <div className="space-y-3">
                  {(data.cases || []).map((c) => (
                    <div key={c.case_id} className="rounded-lg border border-border bg-card p-4 shadow-card text-[12.5px]">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-semibold text-primary">{c.case_id}</span>
                        <span className="text-muted-foreground">as_of {c.as_of} · budget ${c.budget_usd}</span>
                      </div>
                      <p className="mt-1.5 text-foreground">{c.question}</p>
                      {c.decision && (
                        <p className="mt-2 rounded bg-muted/50 p-2 text-[12px] text-muted-foreground">
                          <strong className="text-foreground">Agent Rationale:</strong> {c.decision.rationale}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'Experiments' && (
                <div className="space-y-3">
                  {(data.comparisons || []).length === 0 ? (
                    <p className="text-[13px] text-muted-foreground">No comparisons recorded for this campaign in the selected run.</p>
                  ) : (
                    data.comparisons.map((cmpItem, i) => (
                      <div key={i} className="rounded-lg border border-border bg-card p-4 shadow-card text-[12.5px]">
                        <div className="flex justify-between font-semibold">
                          <span>{cmpItem.comparison_id || 'Proposed A/B Test'} ({cmpItem.case_id})</span>
                          <StatusBadge status={cmpItem.status === 'analyzed' ? 'Completed' : 'Running'} />
                        </div>
                        <p className="mt-1 text-muted-foreground">{cmpItem.finding || cmpItem.decision_rule}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'Budget' && (
                <div className="rounded-lg border border-border bg-card p-5 shadow-card">
                  <h2 className="font-heading text-[15px] font-semibold text-foreground mb-3">
                    Agent Budget Allocations ({data.allocations?.length || 0})
                  </h2>
                  <div className="space-y-2 text-[12.5px]">
                    {(data.allocations || []).map((a, idx) => (
                      <div key={idx} className="flex justify-between border-b border-border pb-2">
                        <span>{a.case_id} · {a.ad_variant_id} ({a.scope?.scope_id})</span>
                        <span className="font-semibold tabular-nums">${a.allocation_usd}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'Recommendations' && (
                <div className="space-y-3">
                  {(data.creative_recommendations || []).map((cr, idx) => (
                    <div key={idx} className="rounded-lg border border-border bg-card p-4 shadow-card text-[12.5px]">
                      <div className="font-semibold text-foreground">{cr.case_id} · {cr.ad_variant_id} · {cr.element}</div>
                      <p className="mt-1 text-muted-foreground">{cr.proposed_change}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </PageContainer>
    </AppShell>
  );
}
