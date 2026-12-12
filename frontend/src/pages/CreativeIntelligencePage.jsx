import { useMemo, useState } from 'react';
import { RefreshCw, Eye, Sparkles, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { FilterPills } from '../components/ui/FilterPills';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { DEMO_CREATIVES } from '../data/demoData';

export function CreativeIntelligencePage() {
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedCreative, setSelectedCreative] = useState(null);
  const [assetAId, setAssetAId] = useState(DEMO_CREATIVES[0].id);
  const [assetBId, setAssetBId] = useState(DEMO_CREATIVES[1].id);
  const [analyzing, setAnalyzing] = useState(false);

  const scoredAssets = DEMO_CREATIVES.filter((c) => c.scores !== null);
  const assetA = scoredAssets.find((c) => c.id === assetAId) || scoredAssets[0];
  const assetB = scoredAssets.find((c) => c.id === assetBId) || scoredAssets[1];

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return DEMO_CREATIVES;
    return DEMO_CREATIVES.filter((c) => c.status === statusFilter);
  }, [statusFilter]);

  function handleRerun() {
    setAnalyzing(true);
    setTimeout(() => setAnalyzing(false), 900);
  }

  return (
    <AppShell breadcrumbs={[{ label: 'Creative Intelligence' }]}>
      <PageContainer
        title="Creative Intelligence"
        subtitle="What each ad actually looks like, what it says, and where it can be improved — with a clear line between visual inspection and metadata-only analysis."
        actions={
          <button
            type="button"
            onClick={handleRerun}
            disabled={analyzing}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3.5 text-[13px] font-medium text-foreground shadow-card hover:bg-muted disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${analyzing ? 'animate-spin' : ''}`} />
            {analyzing ? 'Re-running…' : 'Re-run analysis'}
          </button>
        }
      >
        {/* 4 Summary cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Visually inspected</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-emerald-600 tabular-nums">3</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Metadata only</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">2</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Processing</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-primary tabular-nums">1</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Failed / unsupported</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">2</div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="mt-4">
          <FilterPills
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: 'All', value: 'All', count: 8 },
              { label: 'Completed', value: 'Completed' },
              { label: 'Metadata only', value: 'Metadata only' },
              { label: 'Processing', value: 'Processing' },
              { label: 'Failed', value: 'Failed' },
              { label: 'Unsupported', value: 'Unsupported' },
            ]}
          />
        </div>

        {/* Main 2:1 Grid */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">
              Creative gallery
            </h2>
            <p className="text-[12px] text-muted-foreground">
              {filtered.length} assets · click an asset for the full analysis
            </p>

            {filtered.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No assets in this state"
                  description="Switch the filter pill to inspect other creative assets."
                />
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((cr) => (
                  <button
                    key={cr.id}
                    type="button"
                    onClick={() => setSelectedCreative(cr)}
                    className="group rounded-lg border border-border bg-card p-2.5 text-left transition-shadow hover:shadow-lift"
                  >
                    <div
                      className={`flex h-36 flex-col justify-between rounded-md bg-gradient-to-br ${cr.gradient} p-3 text-white`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-black/35 px-2 py-0.5 text-[10.5px] font-medium">
                          {cr.format}
                        </span>
                        <StatusBadge status={cr.status} />
                      </div>
                      <div>
                        <div className="text-[13px] font-semibold leading-snug drop-shadow-sm">
                          {cr.headline}
                        </div>
                        <span className="mt-1.5 inline-block rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-900">
                          {cr.cta}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 px-1">
                      <div className="truncate text-[13px] font-semibold text-foreground group-hover:text-primary">
                        {cr.title}
                      </div>
                      <div className="truncate text-[11.5px] text-muted-foreground">
                        {cr.platform} · {cr.campaign}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11.5px]">
                        <span className="text-muted-foreground">{cr.inspection}</span>
                        <span className="font-semibold text-foreground tabular-nums">
                          {cr.confidence ? `${cr.confidence}% confidence` : '—'}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right column: Comparison + How analysis works */}
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-card p-5 shadow-card">
              <h2 className="font-heading text-[15px] font-semibold text-foreground">
                Creative comparison
              </h2>
              <p className="text-[12px] text-muted-foreground">
                Compare two assets on the same scoring scale
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    ASSET A
                  </label>
                  <select
                    value={assetA.id}
                    onChange={(e) => setAssetAId(e.target.value)}
                    className="h-8 w-full rounded-md border border-input bg-background px-2 text-[12px]"
                  >
                    {scoredAssets.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    ASSET B
                  </label>
                  <select
                    value={assetB.id}
                    onChange={(e) => setAssetBId(e.target.value)}
                    className="h-8 w-full rounded-md border border-input bg-background px-2 text-[12px]"
                  >
                    {scoredAssets.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {[
                  ['HOOK STRENGTH', assetA.scores.hook, assetB.scores.hook],
                  ['CLARITY', assetA.scores.clarity, assetB.scores.clarity],
                  ['EMOTIONAL PULL', assetA.scores.emotion, assetB.scores.emotion],
                  ['CTA STRENGTH', assetA.scores.cta, assetB.scores.cta],
                ].map(([label, aVal, bVal]) => (
                  <div key={label}>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold tabular-nums text-foreground">{aVal}</span>
                      <span className="text-[10px] font-semibold tracking-[0.08em] text-muted-foreground">
                        {label}
                      </span>
                      <span className="font-semibold tabular-nums text-foreground">{bVal}</span>
                    </div>
                    <div className="mt-1 grid grid-cols-2 gap-1.5">
                      <div className="flex justify-end h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${aVal}%` }} />
                      </div>
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full bg-[hsl(var(--chart-2))] rounded-full" style={{ width: `${bVal}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-[12px] text-muted-foreground">
                Both assets were visually inspected, so the comparison is like-for-like.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-5 shadow-card">
              <h2 className="font-heading text-[15px] font-semibold text-foreground">
                How analysis works
              </h2>
              <p className="text-[12px] text-muted-foreground">What the engine can and cannot see</p>

              <div className="mt-4 space-y-3 text-[12px]">
                <div className="flex items-start gap-2.5">
                  <Eye className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <div className="font-semibold text-foreground">Visual inspection</div>
                    <p className="text-muted-foreground">
                      Frames, layout, contrast and CTA placement are read directly from the asset.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <div className="font-semibold text-foreground">Copy analysis</div>
                    <p className="text-muted-foreground">
                      Headline, body and CTA text are evaluated for clarity and claim strength.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div>
                    <div className="font-semibold text-foreground">Metadata only</div>
                    <p className="text-muted-foreground">
                      When an asset cannot be opened, only feed fields are read. Scores stay empty — never estimated.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Creative Detail Modal */}
        <ModalDialog
          open={Boolean(selectedCreative)}
          onClose={() => setSelectedCreative(null)}
          title={selectedCreative?.title}
          subtitle={
            selectedCreative
              ? `${selectedCreative.platform} · ${selectedCreative.campaign} · ${selectedCreative.format}`
              : ''
          }
          maxWidth="max-w-xl"
          footer={
            <button
              type="button"
              onClick={() => setSelectedCreative(null)}
              className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium text-foreground hover:bg-muted"
            >
              Close
            </button>
          }
        >
          {selectedCreative && (
            <div className="space-y-4">
              <div
                className={`rounded-md bg-gradient-to-br ${selectedCreative.gradient} p-5 text-white`}
              >
                <div className="text-[10px] font-semibold uppercase tracking-[0.1em] opacity-80">
                  SPONSORED
                </div>
                <div className="mt-2 font-heading text-[18px] font-bold">
                  {selectedCreative.headline}
                </div>
                <p className="mt-1 text-[13px] opacity-90">{selectedCreative.body}</p>
                <span className="mt-3 inline-block rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-slate-900">
                  {selectedCreative.cta}
                </span>
              </div>

              {selectedCreative.scores ? (
                <div>
                  <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    CREATIVE SCORES
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      ['Hook strength', selectedCreative.scores.hook],
                      ['Clarity', selectedCreative.scores.clarity],
                      ['Emotional pull', selectedCreative.scores.emotion],
                      ['CTA strength', selectedCreative.scores.cta],
                    ].map(([label, val]) => (
                      <div key={label} className="rounded-md border border-border p-2.5">
                        <div className="flex justify-between text-[12px]">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-bold text-foreground tabular-nums">{val}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${val}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-md border border-border bg-muted/40 p-3 text-[12.5px] text-muted-foreground">
                  {selectedCreative.inspection}: visual scores are omitted when frames cannot be inspected.
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    STRENGTHS
                  </div>
                  <ul className="space-y-1.5 text-[12.5px]">
                    {selectedCreative.strengths.map((s) => (
                      <li key={s} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    WEAKNESSES
                  </div>
                  <ul className="space-y-1.5 text-[12.5px]">
                    {selectedCreative.weaknesses.map((w) => (
                      <li key={w} className="flex items-start gap-1.5">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  SUGGESTED NEXT STEPS
                </div>
                <ul className="space-y-1 text-[12.5px]">
                  {selectedCreative.nextSteps.map((step) => (
                    <li key={step} className="flex items-center gap-1.5 text-foreground">
                      <ArrowRight className="h-3.5 w-3.5 text-primary" />
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
