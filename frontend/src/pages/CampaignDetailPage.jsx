import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, Pause, Play, MoreHorizontal, ArrowUpRight, Sparkles } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { SpendOutcomesChart } from '../components/charts/SpendOutcomesChart';
import { CostEfficiencyChart } from '../components/charts/CostEfficiencyChart';
import {
  DEMO_CAMPAIGNS,
  DEMO_DAILY_SERIES,
  DEMO_CREATIVES,
  DEMO_EXPERIMENTS,
  DEMO_RECOMMENDATIONS,
} from '../data/demoData';

const TABS = [
  'Overview',
  'Performance',
  'Ads & creatives',
  'Audience & placements',
  'Experiments',
  'Budget',
  'Recommendations',
];

export function CampaignDetailPage() {
  const { id } = useParams();
  const baseCampaign = DEMO_CAMPAIGNS.find((c) => c.id === id) || DEMO_CAMPAIGNS[0];

  const [campaign, setCampaign] = useState(baseCampaign);
  const [activeTab, setActiveTab] = useState('Overview');
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState(baseCampaign.name);
  const [editBudget, setEditBudget] = useState(String(baseCampaign.budget));

  const pctBudget = campaign.budget > 0 ? Math.round((campaign.spend / campaign.budget) * 100) : 0;
  const linkedCreatives = DEMO_CREATIVES.filter((cr) => cr.platform === campaign.platform);
  const linkedExperiments = DEMO_EXPERIMENTS.filter((ex) => ex.campaign === campaign.name);
  const linkedRecs = DEMO_RECOMMENDATIONS.filter((r) => r.campaign === campaign.name);

  function togglePause() {
    setCampaign((prev) => ({
      ...prev,
      status: prev.status === 'Paused' ? 'Active' : 'Paused',
    }));
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    setCampaign((prev) => ({
      ...prev,
      name: editName.trim() || prev.name,
      budget: Number(editBudget) || prev.budget,
    }));
    setEditOpen(false);
  }

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Campaigns', to: '/campaigns' },
        { label: campaign.name },
      ]}
    >
      <PageContainer>
        <Link
          to="/campaigns"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All campaigns
        </Link>

        {/* Header */}
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-heading text-[24px] font-bold tracking-[-0.03em] text-foreground">
                {campaign.name}
              </h1>
              <StatusBadge status={campaign.status} />
            </div>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              {campaign.platform} · {campaign.objective} · Owner {campaign.owner} · Started {campaign.started}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditName(campaign.name);
                setEditBudget(String(campaign.budget));
                setEditOpen(true);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-[13px] font-medium text-foreground shadow-card hover:bg-muted"
            >
              <Edit2 className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={togglePause}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-[13px] font-medium text-foreground shadow-card hover:bg-muted"
            >
              {campaign.status === 'Paused' ? (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Resume
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </>
              )}
            </button>
            <button
              type="button"
              aria-label="More options"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-muted-foreground shadow-card hover:bg-muted hover:text-foreground"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 4-column summary strip */}
        <div className="mt-5 grid grid-cols-2 divide-y divide-border rounded-lg border border-border bg-card shadow-card md:grid-cols-4 md:divide-x md:divide-y-0">
          <div className="p-4">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              SPEND
            </div>
            <div className="mt-1 font-heading text-[22px] font-bold text-foreground tabular-nums">
              ${campaign.spend.toLocaleString()}
            </div>
            <div className="text-[11.5px] text-muted-foreground">
              {pctBudget}% of ${campaign.budget.toLocaleString()}
            </div>
          </div>
          <div className="p-4">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              CONFIRMED OUTCOMES
            </div>
            <div className="mt-1 font-heading text-[22px] font-bold text-foreground tabular-nums">
              {campaign.outcomes.toLocaleString()}
            </div>
            <div className="text-[11.5px] text-muted-foreground">{campaign.objective}</div>
          </div>
          <div className="p-4">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              COST PER OUTCOME
            </div>
            <div className="mt-1 font-heading text-[22px] font-bold text-foreground tabular-nums">
              ${campaign.cpo.toFixed(2)}
            </div>
            <div className="text-[11.5px] text-muted-foreground">Blended, 7-day window</div>
          </div>
          <div className="p-4">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              RETURN ON AD SPEND
            </div>
            <div className="mt-1 font-heading text-[22px] font-bold text-foreground tabular-nums">
              {campaign.roas.toFixed(2)}x
            </div>
            <div className="text-[11.5px] text-muted-foreground">Revenue ÷ spend</div>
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
                  active
                    ? 'border-primary text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div className="mt-5">
          {activeTab === 'Overview' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Spend &amp; confirmed outcomes
                </h2>
                <p className="text-[12px] text-muted-foreground">Last 14 days · daily granularity</p>
                <div className="mt-4">
                  <SpendOutcomesChart data={DEMO_DAILY_SERIES} />
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-[11.5px] text-muted-foreground">
                  <span>
                    Blended cost per outcome ${campaign.cpo.toFixed(2)} · {pctBudget}% of budget used
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('Performance')}
                    className="font-medium text-primary hover:underline"
                  >
                    Full performance breakdown
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-card p-5 shadow-card">
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Campaign health
                </h2>
                <p className="text-[12px] text-muted-foreground">Guardrails evaluated hourly</p>
                <div className="mt-3 flex items-center gap-3 rounded-md border border-border bg-muted/40 p-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border-4 border-emerald-500 font-heading text-[14px] font-bold text-foreground tabular-nums">
                    {campaign.healthScore}
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-foreground">Healthy</div>
                    <div className="text-[11.5px] text-muted-foreground">
                      All guardrails inside range.
                    </div>
                  </div>
                </div>
                <div className="mt-4 space-y-3 text-[12.5px]">
                  {[
                    ['Delivery pacing', `${pctBudget}% of budget`],
                    ['Cost per outcome vs. account median', `$${campaign.cpo.toFixed(2)} vs. $41.56`],
                    ['Creative refresh', `${campaign.creativesCount} live assets · last swap 9 days ago`],
                    ['Audience frequency', '3.6 impressions / user / week'],
                  ].map(([title, sub]) => (
                    <div key={title} className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-medium text-foreground">{title}</div>
                        <div className="text-[11.5px] text-muted-foreground">{sub}</div>
                      </div>
                      <StatusBadge status="Healthy" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Open recommendations
                </h2>
                <p className="text-[12px] text-muted-foreground">
                  {linkedRecs.length} items for this campaign
                </p>
                <div className="mt-3 space-y-2.5">
                  {(linkedRecs.length > 0 ? linkedRecs : DEMO_RECOMMENDATIONS.slice(0, 2)).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded-md border border-border p-3"
                    >
                      <div>
                        <div className="text-[13px] font-medium text-foreground">{r.title}</div>
                        <div className="text-[11.5px] text-muted-foreground">
                          {r.impact} · {r.confidence}% confidence
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-border bg-card p-5 shadow-card">
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  What changed this week
                </h2>
                <p className="text-[12px] text-muted-foreground">Compared with the prior 7 days</p>
                <div className="mt-3 space-y-2 text-[12.5px]">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Spend</span>
                    <span className="font-semibold text-foreground tabular-nums">+6.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Confirmed outcomes</span>
                    <span className="font-semibold text-emerald-600 tabular-nums">+11.4%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Cost per outcome</span>
                    <span className="font-semibold text-emerald-600 tabular-nums">-4.7%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Impression share lost to budget</span>
                    <span className="font-semibold text-amber-600 tabular-nums">18%</span>
                  </div>
                </div>
                <div className="mt-4 flex items-start gap-2 rounded-md border border-border bg-muted/40 p-2.5 text-[11.5px] text-muted-foreground">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <span>
                    Outcomes grew faster than spend, so efficiency improved. The Budget tab shows what a cap increase would unlock.
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Performance' && (
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-card p-5 shadow-card">
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Daily cost efficiency
                </h2>
                <p className="text-[12px] text-muted-foreground">
                  Cost per outcome vs. account median ($41.56)
                </p>
                <div className="mt-3">
                  <CostEfficiencyChart data={DEMO_DAILY_SERIES} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Ads & creatives' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(linkedCreatives.length > 0 ? linkedCreatives : DEMO_CREATIVES.slice(0, 3)).map((cr) => (
                <div key={cr.id} className="rounded-lg border border-border bg-card p-4 shadow-card">
                  <div className={`h-28 rounded-md bg-gradient-to-br ${cr.gradient} p-3 text-white flex flex-col justify-between`}>
                    <div className="flex justify-between text-[11px]">
                      <span className="rounded bg-black/30 px-2 py-0.5">{cr.format}</span>
                      <StatusBadge status={cr.status} />
                    </div>
                    <div className="text-[13px] font-semibold">{cr.headline}</div>
                  </div>
                  <div className="mt-3 text-[13px] font-semibold text-foreground">{cr.title}</div>
                  <div className="text-[11.5px] text-muted-foreground">
                    {cr.inspection} {cr.confidence ? `· ${cr.confidence}% confidence` : ''}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Audience & placements' && (
            <div className="rounded-lg border border-border bg-card p-5 shadow-card">
              <h2 className="font-heading text-[15px] font-semibold text-foreground">
                Placement &amp; audience delivery
              </h2>
              <p className="mt-1 text-[12.5px] text-muted-foreground">
                Illustrative breakdown for {campaign.name} ({campaign.platform}).
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-md border border-border p-3">
                  <div className="text-[11px] uppercase text-muted-foreground">Primary placement</div>
                  <div className="mt-1 font-heading text-[16px] font-semibold text-foreground">
                    {campaign.platform} Core Feed / Search
                  </div>
                </div>
                <div className="rounded-md border border-border p-3">
                  <div className="text-[11px] uppercase text-muted-foreground">Audience overlap</div>
                  <div className="mt-1 font-heading text-[16px] font-semibold text-foreground">14%</div>
                </div>
                <div className="rounded-md border border-border p-3">
                  <div className="text-[11px] uppercase text-muted-foreground">Weekly frequency</div>
                  <div className="mt-1 font-heading text-[16px] font-semibold text-foreground">3.6</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Experiments' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {(linkedExperiments.length > 0 ? linkedExperiments : DEMO_EXPERIMENTS.slice(0, 2)).map((ex) => (
                <div key={ex.id} className="rounded-lg border border-border bg-card p-4 shadow-card">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-heading text-[14px] font-semibold text-foreground">{ex.title}</div>
                    <StatusBadge status={ex.status} />
                  </div>
                  <div className="mt-1 text-[12px] text-muted-foreground">{ex.window}</div>
                  <p className="mt-3 text-[12.5px] text-muted-foreground">{ex.note}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Budget' && (
            <div className="rounded-lg border border-border bg-card p-5 shadow-card">
              <h2 className="font-heading text-[15px] font-semibold text-foreground">
                Budget pacing &amp; cap
              </h2>
              <p className="mt-1 text-[12.5px] text-muted-foreground">
                Current spend ${campaign.spend.toLocaleString()} of ${campaign.budget.toLocaleString()} ({pctBudget}%).
              </p>
              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, pctBudget)}%` }} />
              </div>
            </div>
          )}

          {activeTab === 'Recommendations' && (
            <div className="space-y-3">
              {(linkedRecs.length > 0 ? linkedRecs : DEMO_RECOMMENDATIONS.slice(0, 2)).map((r) => (
                <div key={r.id} className="rounded-lg border border-border bg-card p-4 shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="text-[13.5px] font-semibold text-foreground">{r.title}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="mt-1 text-[12.5px] text-muted-foreground">{r.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <ModalDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          title="Edit campaign"
          footer={
            <>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="edit-campaign-form"
                className="rounded-md bg-primary px-3.5 py-1.5 text-[13px] font-medium text-primary-foreground"
              >
                Save changes
              </button>
            </>
          }
        >
          <form id="edit-campaign-form" onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="mb-1 block text-[12.5px] font-medium">Campaign name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-[13px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12.5px] font-medium">Budget ($)</label>
              <input
                type="number"
                value={editBudget}
                onChange={(e) => setEditBudget(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-[13px]"
              />
            </div>
          </form>
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
