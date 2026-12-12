import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, Plus, Megaphone, Gauge, Activity, ArrowUpRight, Sparkles } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { KpiCard } from '../components/ui/KpiCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { SpendOutcomesChart } from '../components/charts/SpendOutcomesChart';
import { CampaignStatusDonut } from '../components/charts/CampaignStatusDonut';
import { MiniSparkline } from '../components/charts/MiniSparkline';
import { useShell } from '../context/ShellContext';
import {
  DEMO_KPI_SUMMARY,
  DEMO_DAILY_SERIES,
  DEMO_CAMPAIGN_STATUS,
  DEMO_CAMPAIGNS,
  DEMO_PLATFORM_ALLOCATION,
  DEMO_RECOMMENDATIONS,
  DEMO_RECENT_ACTIVITY,
} from '../data/demoData';

const SPARK_SPEND = [42, 44, 43, 45, 44, 46, 47, 46].map((v) => ({ v }));
const SPARK_OUTCOMES = [120, 128, 126, 134, 138, 145, 148, 152].map((v) => ({ v }));
const SPARK_CPO = [44, 43, 43.5, 42.8, 42, 41.8, 41.6, 41.5].map((v) => ({ v }));
const SPARK_NET = [510, 535, 540, 560, 580, 595, 608, 612].map((v) => ({ v }));

export function OverviewPage() {
  const navigate = useNavigate();
  const { dateWindow } = useShell();
  const kpi = DEMO_KPI_SUMMARY[dateWindow] || DEMO_KPI_SUMMARY['Last 30 days'];

  const [newCampaignOpen, setNewCampaignOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPlatform, setNewPlatform] = useState('Meta');
  const [newBudget, setNewBudget] = useState('15000');
  const [toast, setToast] = useState(null);

  const topCampaigns = [
    DEMO_CAMPAIGNS[1],
    DEMO_CAMPAIGNS[0],
    DEMO_CAMPAIGNS[5],
    DEMO_CAMPAIGNS[7],
    DEMO_CAMPAIGNS[2],
  ];

  const topRecs = DEMO_RECOMMENDATIONS.slice(0, 3);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function handleExportCsv() {
    const rows = [
      ['Campaign', 'Platform', 'Spend', 'Outcomes', 'CPO', 'ROAS', 'Status'],
      ...topCampaigns.map((c) => [c.name, c.platform, c.spend, c.outcomes, c.cpo, `${c.roas}x`, c.status]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campaignpilot-overview-sample.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported illustrative overview summary CSV.');
  }

  function handleCreateCampaign(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    setNewCampaignOpen(false);
    showToast(`Draft campaign “${newName.trim()}” (${newPlatform}) created in demo workspace.`);
    setNewName('');
  }

  return (
    <AppShell breadcrumbs={[{ label: 'Overview' }]}>
      <PageContainer
        title="Overview"
        subtitle="Performance across all connected ad accounts. Figures are illustrative sample data for this design reference."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3.5 text-[13px] font-medium text-foreground shadow-card transition-colors hover:bg-muted"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <button
              type="button"
              onClick={() => setNewCampaignOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground shadow-card transition-opacity hover:opacity-95"
            >
              <Plus className="h-3.5 w-3.5" />
              New campaign
            </button>
          </>
        }
      >
        {toast && (
          <div className="mb-4 rounded-md border border-primary/20 bg-secondary px-4 py-2.5 text-[13px] font-medium text-secondary-foreground">
            {toast}
          </div>
        )}

        {/* 4 KPI cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Total ad spend"
            value={kpi.spend}
            delta={kpi.spendDelta}
            deltaTone="negative"
            subtitle={`${dateWindow} · 5 platforms`}
            sparklineData={SPARK_SPEND}
            sparklineColor="hsl(var(--chart-1))"
          />
          <KpiCard
            title="Confirmed outcomes"
            value={kpi.outcomes}
            delta={kpi.outcomesDelta}
            deltaTone="positive"
            subtitle="+12.6% vs. prior period"
            sparklineData={SPARK_OUTCOMES}
            sparklineColor="hsl(var(--chart-2))"
          />
          <KpiCard
            title="Cost per outcome"
            value={kpi.cpo}
            delta={kpi.cpoDelta}
            deltaTone="positive"
            subtitle="Blended across all platforms"
            sparklineData={SPARK_CPO}
            sparklineColor="hsl(var(--chart-3))"
          />
          <KpiCard
            title="Net value"
            value={kpi.netValue}
            delta={kpi.netValueDelta}
            deltaTone="positive"
            subtitle="Revenue − spend, after refunds"
            sparklineData={SPARK_NET}
            sparklineColor="hsl(var(--chart-4))"
          />
        </div>

        {/* Secondary strip */}
        <div className="mt-4 grid grid-cols-1 divide-y divide-border rounded-lg border border-border bg-card shadow-card md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <Megaphone className="h-4 w-4" />
            </span>
            <div>
              <div className="text-[12px] text-muted-foreground">Active campaigns</div>
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-[18px] font-bold text-foreground tabular-nums">9</span>
                <span className="text-[12px] text-muted-foreground">+2 this month</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <Gauge className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[12px] text-muted-foreground">Budget utilization</div>
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-[18px] font-bold text-foreground tabular-nums">78.4%</span>
                <span className="truncate text-[12px] text-muted-foreground tabular-nums">$284.3K of $362.6K</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[78.4%] rounded-full bg-primary" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <Activity className="h-4 w-4" />
            </span>
            <div>
              <div className="text-[12px] text-muted-foreground">Account health</div>
              <div className="flex items-baseline gap-2">
                <span className="font-heading text-[18px] font-bold text-foreground tabular-nums">86 / 100</span>
                <span className="text-[12px] text-muted-foreground">2 campaigns need attention</span>
              </div>
            </div>
          </div>
        </div>

        {/* Spend vs outcomes + Campaign status */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Spend vs. confirmed outcomes
                </h2>
                <p className="text-[12px] text-muted-foreground">
                  Daily ad spend against confirmed outcomes · {dateWindow.toLowerCase()}
                </p>
              </div>
              <div className="flex items-center gap-4 text-[12px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[hsl(var(--chart-1))]" />
                  Spend
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[hsl(var(--chart-2))]" />
                  Outcomes
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-6">
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  SPEND
                </div>
                <div className="font-heading text-[18px] font-bold text-foreground tabular-nums">
                  {kpi.chartSpend}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  OUTCOMES
                </div>
                <div className="font-heading text-[18px] font-bold text-foreground tabular-nums">
                  {kpi.chartOutcomes}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  BLENDED COST
                </div>
                <div className="font-heading text-[18px] font-bold text-foreground tabular-nums">
                  {kpi.blendedCost}
                </div>
              </div>
            </div>

            <div className="mt-3">
              <SpendOutcomesChart data={DEMO_DAILY_SERIES} />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11.5px] text-muted-foreground">
              <span>Confirmed outcomes are de-duplicated across platforms within a 7-day attribution window.</span>
              <span className="font-medium text-foreground">0.0% vs. prior period</span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-border bg-card p-5 shadow-card">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-heading text-[15px] font-semibold text-foreground">
                    Campaign status
                  </h2>
                  <p className="text-[12px] text-muted-foreground">18 campaigns across 5 platforms</p>
                </div>
                <Link
                  to="/campaigns"
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
                >
                  View all
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="my-4">
                <CampaignStatusDonut data={DEMO_CAMPAIGN_STATUS} total={18} />
              </div>

              <div className="space-y-2">
                {DEMO_CAMPAIGN_STATUS.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-[12.5px]">
                    <span className="flex items-center gap-2 text-foreground">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="flex items-center gap-3 tabular-nums">
                      <span className="font-semibold text-foreground">{item.count}</span>
                      <span className="w-8 text-right text-muted-foreground">{item.pct}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 border-t border-border pt-3 text-[11.5px] text-muted-foreground">
              <strong className="font-semibold text-foreground">2 campaigns</strong> are learning — no action needed until the learning phase ends.
            </div>
          </div>
        </div>

        {/* Top-performing campaigns + Recent AI recommendations */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
            <div className="mb-3 flex items-start justify-between">
              <div>
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Top-performing campaigns
                </h2>
                <p className="text-[12px] text-muted-foreground">
                  Ranked by confirmed outcomes in the selected window
                </p>
              </div>
              <Link
                to="/campaigns"
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
              >
                All campaigns
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-border text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    <th className="py-2 pr-3">Campaign</th>
                    <th className="py-2 px-3 text-right">Spend</th>
                    <th className="py-2 px-3 text-right">Outcomes</th>
                    <th className="py-2 px-3 text-right">Cost</th>
                    <th className="py-2 px-3">12-Day Trend</th>
                    <th className="py-2 pl-3 text-right">ROAS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {topCampaigns.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => navigate(`/campaigns/${c.id}`)}
                      className="cursor-pointer transition-colors hover:bg-muted/50"
                    >
                      <td className="py-2.5 pr-3">
                        <div className="text-[13px] font-medium text-foreground">{c.name}</div>
                        <div className="text-[11.5px] text-muted-foreground">
                          {c.platform} · {c.objective}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right text-[13px] tabular-nums text-foreground">
                        ${c.spend.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right text-[13px] tabular-nums text-foreground">
                        {c.outcomes.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right text-[13px] tabular-nums text-foreground">
                        ${c.cpo.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3">
                        <MiniSparkline values={c.trend} />
                      </td>
                      <td className="py-2.5 pl-3 text-right text-[13px] font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {c.roas.toFixed(2)}x
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11.5px] text-muted-foreground">
              <StatusBadge status="Active" />
              <span>Sample data · not connected to a live ad account</span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-border bg-card p-5 shadow-card">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-heading text-[15px] font-semibold text-foreground">
                    Recent AI recommendations
                  </h2>
                  <p className="text-[12px] text-muted-foreground">
                    Generated from 30 days of campaign evidence
                  </p>
                </div>
              </div>
              <Link
                to="/recommendations"
                className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
              >
                Open center
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>

              <div className="mt-3 space-y-2.5">
                {topRecs.map((rec) => (
                  <div
                    key={rec.id}
                    onClick={() => navigate('/recommendations')}
                    className="cursor-pointer rounded-md border border-border bg-background/60 p-3 transition-colors hover:bg-muted/60"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          rec.priority === 'Critical'
                            ? 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                            : rec.priority === 'High'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                            : 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300'
                        }`}
                      >
                        {rec.priority}
                      </span>
                      <span className="text-muted-foreground tabular-nums">
                        {rec.confidence}% confidence
                      </span>
                    </div>
                    <div className="mt-1.5 text-[13px] font-semibold text-foreground">
                      {rec.title}
                    </div>
                    <div className="text-[11.5px] text-muted-foreground">{rec.campaign}</div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${rec.confidence}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        {rec.impact}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-md border border-border bg-muted/40 p-2.5 text-[11.5px] text-muted-foreground">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <span>Recommendations never apply themselves — you approve every change.</span>
            </div>
          </div>
        </div>

        {/* Budget allocation + Recent activity */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="flex flex-col justify-between rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-heading text-[15px] font-semibold text-foreground">
                    Budget allocation
                  </h2>
                  <p className="text-[12px] text-muted-foreground">
                    Spend distribution across platforms in the selected window
                  </p>
                </div>
                <Link
                  to="/budget-optimizer"
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
                >
                  Optimize
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
                {DEMO_PLATFORM_ALLOCATION.map((p) => (
                  <div
                    key={p.platform}
                    style={{ width: `${p.pct}%`, backgroundColor: p.color }}
                    title={`${p.platform}: ${p.spend} (${p.pct}%)`}
                  />
                ))}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {DEMO_PLATFORM_ALLOCATION.map((p) => (
                  <div key={p.platform} className="flex items-center justify-between gap-3 text-[12.5px]">
                    <span className="flex items-center gap-2 text-foreground">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                      {p.platform}
                    </span>
                    <div className="flex flex-1 items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${p.pct}%`, backgroundColor: p.color }}
                        />
                      </div>
                      <span className="font-semibold tabular-nums text-foreground">{p.spend}</span>
                      <span className="w-8 text-right tabular-nums text-muted-foreground">{p.pct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[12px]">
              <span className="text-muted-foreground">
                Unallocated budget available: <strong className="text-foreground">$12,400</strong>
              </span>
              <Link to="/recommendations" className="font-medium text-primary hover:underline">
                Review recommendation
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-card">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">
              Recent activity
            </h2>
            <p className="text-[12px] text-muted-foreground">Decisions and system events</p>

            <div className="mt-4 space-y-3.5">
              {DEMO_RECENT_ACTIVITY.map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-semibold text-secondary-foreground">
                    {act.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] leading-snug text-foreground">{act.text}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-[11.5px] text-muted-foreground">
          CampaignPilot AI · design reference with illustrative data · 78.4% of budget utilised in the current window
        </p>

        <ModalDialog
          open={newCampaignOpen}
          onClose={() => setNewCampaignOpen(false)}
          title="Create draft campaign"
          subtitle="Creates a local draft in the illustrative workspace."
          footer={
            <>
              <button
                type="button"
                onClick={() => setNewCampaignOpen(false)}
                className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium text-foreground hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="new-campaign-form"
                className="rounded-md bg-primary px-3.5 py-1.5 text-[13px] font-medium text-primary-foreground hover:opacity-95"
              >
                Create draft
              </button>
            </>
          }
        >
          <form id="new-campaign-form" onSubmit={handleCreateCampaign} className="space-y-4">
            <div>
              <label className="mb-1 block text-[12.5px] font-medium text-foreground">
                Campaign name
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Q1 Prospecting — Video Hook Test"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12.5px] font-medium text-foreground">
                  Platform
                </label>
                <select
                  value={newPlatform}
                  onChange={(e) => setNewPlatform(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option>Meta</option>
                  <option>Google</option>
                  <option>TikTok</option>
                  <option>LinkedIn</option>
                  <option>YouTube</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12.5px] font-medium text-foreground">
                  Monthly budget ($)
                </label>
                <input
                  type="number"
                  min="500"
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
          </form>
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
