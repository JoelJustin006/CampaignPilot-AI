import { useMemo, useState } from 'react';
import { Download, RotateCcw, Filter } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { KpiCard } from '../components/ui/KpiCard';
import { SpendOutcomesChart } from '../components/charts/SpendOutcomesChart';
import { CostEfficiencyChart } from '../components/charts/CostEfficiencyChart';
import { useShell } from '../context/ShellContext';
import { DEMO_CAMPAIGNS, DEMO_DAILY_SERIES, DEMO_PLATFORM_ALLOCATION } from '../data/demoData';

const FUNNEL_STEPS = [
  { label: 'Impressions', value: '4.8M', rate: '100.0%', width: '100%', color: 'hsl(var(--chart-1))' },
  { label: 'Clicks', value: '138.6K', rate: '2.9%', width: '18%', color: 'hsl(var(--chart-2))' },
  { label: 'Sessions', value: '121.4K', rate: '87.6%', width: '16%', color: 'hsl(var(--chart-3))' },
  { label: 'Add to cart', value: '24.2K', rate: '19.9%', width: '10%', color: 'hsl(var(--chart-4))' },
  { label: 'Checkout', value: '9.5K', rate: '39.1%', width: '7%', color: 'hsl(var(--chart-5))' },
  { label: 'Confirmed outcome', value: '6.8K', rate: '72.3%', width: '5%', color: 'hsl(var(--chart-1))' },
];

const PLACEMENTS = [
  { placement: 'Reels', platform: 'Meta', spend: 42180, outcomes: 1284, cpo: 32.85, ctr: '2.4%', eff: 88, effColor: 'bg-emerald-500' },
  { placement: 'Search', platform: 'Google', spend: 61400, outcomes: 1612, cpo: 38.09, ctr: '4.1%', eff: 80, effColor: 'bg-emerald-500' },
  { placement: 'Feed', platform: 'Meta', spend: 58920, outcomes: 1402, cpo: 42.03, ctr: '1.8%', eff: 66, effColor: 'bg-amber-500' },
  { placement: 'In-feed (TikTok)', platform: 'TikTok', spend: 32640, outcomes: 862, cpo: 37.87, ctr: '3.2%', eff: 79, effColor: 'bg-emerald-500' },
  { placement: 'In-stream', platform: 'YouTube', spend: 28310, outcomes: 574, cpo: 49.32, ctr: '0.9%', eff: 52, effColor: 'bg-amber-500' },
  { placement: 'Shopping', platform: 'Google', spend: 39240, outcomes: 968, cpo: 40.54, ctr: '2.1%', eff: 72, effColor: 'bg-amber-500' },
  { placement: 'InMail', platform: 'LinkedIn', spend: 11380, outcomes: 112, cpo: 101.6, ctr: '0.6%', eff: 22, effColor: 'bg-red-500' },
];

export function AnalyticsPage() {
  const { dateWindow } = useShell();
  const [campaignFilter, setCampaignFilter] = useState('All');
  const [platformFilter, setPlatformFilter] = useState('All');
  const [placementFilter, setPlacementFilter] = useState('All');
  const [variantFilter, setVariantFilter] = useState('All');

  const filteredCampaigns = useMemo(() => {
    return DEMO_CAMPAIGNS.filter((c) => {
      if (campaignFilter !== 'All' && c.id !== campaignFilter) return false;
      if (platformFilter !== 'All' && c.platform !== platformFilter) return false;
      return true;
    }).slice(0, 6);
  }, [campaignFilter, platformFilter]);

  const filteredPlacements = useMemo(() => {
    return PLACEMENTS.filter((p) => {
      if (platformFilter !== 'All' && p.platform !== platformFilter) return false;
      if (placementFilter !== 'All' && p.placement !== placementFilter) return false;
      return true;
    });
  }, [platformFilter, placementFilter]);

  function resetFilters() {
    setCampaignFilter('All');
    setPlatformFilter('All');
    setPlacementFilter('All');
    setVariantFilter('All');
  }

  function handleExport() {
    const rows = [
      ['Placement', 'Spend', 'Outcomes', 'CPO', 'CTR'],
      ...filteredPlacements.map((p) => [p.placement, p.spend, p.outcomes, p.cpo, p.ctr]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campaignpilot-analytics-sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell breadcrumbs={[{ label: 'Analytics' }]}>
      <PageContainer
        title="Analytics"
        subtitle="A working view of spend, confirmed outcomes and efficiency across platforms, placements and variants."
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3.5 text-[13px] font-medium text-foreground shadow-card hover:bg-muted"
          >
            <Download className="h-3.5 w-3.5" />
            Export view
          </button>
        }
      >
        {/* Filter Bar */}
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-3 shadow-card">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground mr-1">
            <Filter className="h-3.5 w-3.5" />
            Filters
          </span>
          <select
            value={campaignFilter}
            onChange={(e) => setCampaignFilter(e.target.value)}
            className="h-8 rounded-md border border-input bg-background px-2.5 text-[12.5px] text-foreground"
          >
            <option value="All">All campaigns</option>
            {DEMO_CAMPAIGNS.slice(0, 6).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="h-8 rounded-md border border-input bg-background px-2.5 text-[12.5px] text-foreground"
          >
            <option value="All">All platforms</option>
            <option value="Meta">Meta</option>
            <option value="Google">Google</option>
            <option value="TikTok">TikTok</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="YouTube">YouTube</option>
          </select>
          <select
            value={placementFilter}
            onChange={(e) => setPlacementFilter(e.target.value)}
            className="h-8 rounded-md border border-input bg-background px-2.5 text-[12.5px] text-foreground"
          >
            <option value="All">All placements</option>
            {PLACEMENTS.map((p) => (
              <option key={p.placement} value={p.placement}>
                {p.placement}
              </option>
            ))}
          </select>
          <select
            value={variantFilter}
            onChange={(e) => setVariantFilter(e.target.value)}
            className="h-8 rounded-md border border-input bg-background px-2.5 text-[12.5px] text-foreground"
          >
            <option value="All">All variants</option>
            <option value="Control">Control</option>
            <option value="Treatment">Treatment</option>
          </select>
          <span className="rounded-md bg-muted px-2.5 py-1 text-[12px] text-muted-foreground">
            {dateWindow}
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {/* 4 KPIs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard title="Spend" value="$237,541" subtitle="6,297 outcomes" />
          <KpiCard title="Cost per outcome" value="$37.72" subtitle="Blended" />
          <KpiCard title="Conversion rate" value="4.1%" subtitle="Session → outcome" />
          <KpiCard title="Net value" value="$612,480" subtitle="Revenue − spend" />
        </div>

        {/* Charts row */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Spend &amp; confirmed outcomes
                </h2>
                <p className="text-[12px] text-muted-foreground">{dateWindow} · daily</p>
              </div>
              <span className="rounded-full border border-border px-2.5 py-0.5 text-[11.5px] text-muted-foreground">
                All campaigns
              </span>
            </div>
            <SpendOutcomesChart data={DEMO_DAILY_SERIES} />
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-card">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">
              Cost efficiency
            </h2>
            <p className="text-[12px] text-muted-foreground">Daily cost per confirmed outcome</p>
            <div className="mt-3">
              <CostEfficiencyChart data={DEMO_DAILY_SERIES} />
            </div>
            <p className="mt-2 text-[11.5px] text-muted-foreground">
              Cost per outcome stayed below the account median on 30 of 30 days.
            </p>
          </div>
        </div>

        {/* Funnel + Platform comparison + Secondary metrics */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-5 shadow-card">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">
              Conversion funnel
            </h2>
            <p className="text-[12px] text-muted-foreground">Impression to confirmed outcome</p>
            <div className="mt-4 space-y-3">
              {FUNNEL_STEPS.map((s) => (
                <div key={s.label}>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-foreground">{s.label}</span>
                    <span className="tabular-nums text-muted-foreground">
                      <strong className="text-foreground">{s.value}</strong> · {s.rate}
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{ width: s.width, backgroundColor: s.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11.5px] text-muted-foreground">
              Step rate is measured against the previous step. Impression-to-outcome rate: <strong className="text-foreground">0.14%</strong> (6,842 confirmed outcomes).
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Platform comparison
                </h2>
                <p className="text-[12px] text-muted-foreground">Spend, outcomes and efficiency</p>
              </div>
              <span className="text-[11.5px] text-muted-foreground">All</span>
            </div>
            <div className="mt-4 space-y-3.5">
              {DEMO_PLATFORM_ALLOCATION.map((p) => (
                <div key={p.platform} className="space-y-1">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="flex items-center gap-2 font-medium text-foreground">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                      {p.platform}
                      {p.best && (
                        <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                          Best
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-3 text-[12px] tabular-nums">
                      <span className="text-muted-foreground">{p.outcomes.toLocaleString()}</span>
                      <span className="text-muted-foreground">{p.cpo}</span>
                      <span className="font-semibold text-foreground">{p.spend}</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${p.pct}%`, backgroundColor: p.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-card">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">
              Secondary metrics
            </h2>
            <p className="text-[12px] text-muted-foreground">Supporting decision signals</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                ['CTR', '2.41%'],
                ['CPC', '$2.05'],
                ['CPM', '$58.94'],
                ['FREQUENCY', '3.6'],
                ['VIEWABILITY', '72.4%'],
                ['AVG. ORDER VALUE', '$89.50'],
              ].map(([label, val]) => (
                <div key={label} className="rounded-md border border-border bg-background/60 p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    {label}
                  </div>
                  <div className="mt-1 font-heading text-[16px] font-bold text-foreground tabular-nums">
                    {val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Placement performance */}
        <div className="mt-4 rounded-lg border border-border bg-card p-5 shadow-card">
          <h2 className="font-heading text-[15px] font-semibold text-foreground">
            Placement performance
          </h2>
          <p className="text-[12px] text-muted-foreground">Sorted by cost per outcome</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-border text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  <th className="py-2 pr-3">Placement</th>
                  <th className="py-2 px-3 text-right">Spend</th>
                  <th className="py-2 px-3 text-right">Outcomes</th>
                  <th className="py-2 px-3 text-right">Cost per outcome</th>
                  <th className="py-2 px-3 text-right">CTR</th>
                  <th className="py-2 pl-3">Efficiency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPlacements.map((p) => (
                  <tr key={p.placement} className="hover:bg-muted/40">
                    <td className="py-2.5 pr-3 font-medium text-foreground">{p.placement}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">${p.spend.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{p.outcomes.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">${p.cpo.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{p.ctr}</td>
                    <td className="py-2.5 pl-3">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                        <div className={`h-full rounded-full ${p.effColor}`} style={{ width: `${p.eff}%` }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Campaign comparison */}
        <div className="mt-4 rounded-lg border border-border bg-card p-5 shadow-card">
          <h2 className="font-heading text-[15px] font-semibold text-foreground">
            Campaign comparison
          </h2>
          <p className="text-[12px] text-muted-foreground">Side-by-side efficiency for the selected window</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-border text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  <th className="py-2 pr-3">Campaign</th>
                  <th className="py-2 px-3">Platform</th>
                  <th className="py-2 px-3 text-right">Spend</th>
                  <th className="py-2 px-3 text-right">Outcomes</th>
                  <th className="py-2 px-3 text-right">Cost per outcome</th>
                  <th className="py-2 pl-3 text-right">ROAS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredCampaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/40">
                    <td className="py-2.5 pr-3 font-medium text-foreground">{c.name}</td>
                    <td className="py-2.5 px-3 text-muted-foreground">{c.platform}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">${c.spend.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{c.outcomes.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">${c.cpo.toFixed(2)}</td>
                    <td className="py-2.5 pl-3 text-right font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {c.roas.toFixed(1)}x
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-4 text-center text-[11.5px] text-muted-foreground">
          Illustrative sample data for this design reference · filters update the tables and charts on this page
        </p>
      </PageContainer>
    </AppShell>
  );
}
