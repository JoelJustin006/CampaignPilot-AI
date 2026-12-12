import { useState } from 'react';
import { CheckCircle2, Sparkles, TrendingUp, Target } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { DEMO_BUDGET_ROWS } from '../data/demoData';

const OBJECTIVES = [
  {
    id: 'cpo',
    label: 'Minimize cost per outcome',
    desc: 'Weight spend toward the cheapest confirmed outcomes.',
    icon: Target,
  },
  {
    id: 'net',
    label: 'Maximize net value',
    desc: 'Prefer campaigns with the strongest revenue per dollar.',
    icon: TrendingUp,
  },
  {
    id: 'outcomes',
    label: 'Maximize confirmed outcomes',
    desc: 'Accept a higher cost to deliver more outcomes.',
    icon: Sparkles,
  },
];

const PLATFORM_BAR = [
  { name: 'Meta', amount: '$13,500', pct: 19, color: 'hsl(var(--chart-1))' },
  { name: 'Google', amount: '$26,200', pct: 37, color: 'hsl(var(--chart-2))' },
  { name: 'TikTok', amount: '$11,200', pct: 16, color: 'hsl(var(--chart-3))' },
  { name: 'LinkedIn', amount: '$6,000', pct: 9, color: 'hsl(var(--chart-4))' },
  { name: 'YouTube', amount: '$9,600', pct: 14, color: 'hsl(var(--chart-5))' },
  { name: 'Email', amount: '$3,600', pct: 5, color: 'hsl(var(--info))' },
];

export function BudgetOptimizerPage() {
  const [objective, setObjective] = useState('cpo');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [appliedNote, setAppliedNote] = useState(null);

  const selectedObj = OBJECTIVES.find((o) => o.id === objective) || OBJECTIVES[0];
  const increases = DEMO_BUDGET_ROWS.filter((r) => r.positive);
  const reductions = DEMO_BUDGET_ROWS.filter((r) => !r.positive);

  function handleApply() {
    setReviewOpen(false);
    setAppliedNote(
      `Allocation plan (${selectedObj.label}) recorded locally in demo mode. No live ad platform budgets were modified.`
    );
  }

  return (
    <AppShell breadcrumbs={[{ label: 'Budget Optimizer' }]}>
      <PageContainer
        title="Budget Optimizer"
        subtitle="An evidence-weighted allocation for the next review cycle. Every number shows where it came from, and nothing is applied until you confirm."
        actions={
          <button
            type="button"
            onClick={() => setReviewOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground shadow-card hover:opacity-95"
          >
            Review allocation
          </button>
        }
      >
        {appliedNote && (
          <div className="mb-4 rounded-md border border-primary/20 bg-secondary px-4 py-2.5 text-[13px] font-medium text-secondary-foreground">
            {appliedNote}
          </div>
        )}

        {/* 4 KPI cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Total available</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">$78,000</div>
            <div className="text-[11.5px] text-muted-foreground">This cycle</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Recommended allocation</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">$70,100</div>
            <div className="text-[11.5px] text-muted-foreground">90% of available</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Unallocated</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">$7,900</div>
            <div className="text-[11.5px] text-muted-foreground">Held for the next review</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Evidence strength</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">83%</div>
            <div className="text-[11.5px] text-muted-foreground">Mean confidence across rows</div>
          </div>
        </div>

        {/* Objective selector */}
        <div className="mt-4 rounded-lg border border-border bg-card p-5 shadow-card">
          <h2 className="font-heading text-[15px] font-semibold text-foreground">Objective</h2>
          <p className="text-[12px] text-muted-foreground">
            The objective changes the recommended split — not the underlying evidence
          </p>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {OBJECTIVES.map((obj) => {
              const Icon = obj.icon;
              const active = objective === obj.id;
              return (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => setObjective(obj.id)}
                  className={`rounded-md border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-primary bg-secondary/70'
                      : 'border-border bg-background/50 hover:bg-muted/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-card border border-border text-primary">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    {active && <CheckCircle2 className="h-4 w-4 text-primary" />}
                  </div>
                  <div className="mt-2.5 text-[13px] font-semibold text-foreground">{obj.label}</div>
                  <div className="mt-0.5 text-[12px] text-muted-foreground">{obj.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recommended allocation + Constraint status */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-5 shadow-card lg:col-span-2">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">
              Recommended allocation
            </h2>
            <p className="text-[12px] text-muted-foreground">Budget by platform after optimization</p>

            <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
              {PLATFORM_BAR.map((p) => (
                <div key={p.name} style={{ width: `${p.pct}%`, backgroundColor: p.color }} />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {PLATFORM_BAR.map((p) => (
                <div key={p.name} className="flex items-center justify-between text-[12.5px]">
                  <span className="flex items-center gap-2 text-foreground">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                    {p.name}
                  </span>
                  <span className="font-semibold text-foreground tabular-nums">{p.amount}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-md border border-border bg-muted/40 p-3 text-[12px] text-muted-foreground">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
              <span>
                With the <strong className="text-foreground">{selectedObj.label.toLowerCase()}</strong> objective, 4 ads gain budget and 4 are reduced. The largest increase goes to the ad with the lowest marginal cost per outcome and confidence above 90%.
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-card">
            <h2 className="font-heading text-[15px] font-semibold text-foreground">
              Constraint status
            </h2>
            <p className="text-[12px] text-muted-foreground">Checked before any recommendation is shown</p>

            <div className="mt-4 space-y-3 text-[12.5px]">
              {[
                ['Daily caps', 'All rows inside platform caps', 'Healthy'],
                ['Frequency guardrails', '1 placement nearing 4.5', 'Watch'],
                ['Creative rotation', 'TikTok needs a 3rd asset', 'Watch'],
                ['Efficiency floor', 'No row above $85 cost/outcome', 'Healthy'],
                ['Budget availability', '$7,900 unallocated', 'Healthy'],
              ].map(([title, sub, status]) => (
                <div key={title} className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-foreground">{title}</div>
                    <div className="text-[11.5px] text-muted-foreground">{sub}</div>
                  </div>
                  <StatusBadge status={status} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Allocation detail table */}
        <div className="mt-4 rounded-lg border border-border bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-[15px] font-semibold text-foreground">
                Allocation detail
              </h2>
              <p className="text-[12px] text-muted-foreground">
                8 candidate ads · objective: {selectedObj.label.toLowerCase()}
              </p>
            </div>
            <StatusBadge status="Watch" />
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-border text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  <th className="py-2 pr-3">Ad</th>
                  <th className="py-2 px-3">Placement</th>
                  <th className="py-2 px-3 text-right">Current spend</th>
                  <th className="py-2 px-3 text-right">Recommended</th>
                  <th className="py-2 px-3 text-right">Change</th>
                  <th className="py-2 px-3 text-right">Expected cost</th>
                  <th className="py-2 px-3">Evidence</th>
                  <th className="py-2 pl-3">Constraints</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {DEMO_BUDGET_ROWS.map((row) => (
                  <tr key={row.id} className="align-top hover:bg-muted/40">
                    <td className="py-3 pr-3 max-w-[260px]">
                      <div className="font-semibold text-foreground">{row.ad}</div>
                      <div className="mt-0.5 text-[11.5px] text-muted-foreground">{row.rationale}</div>
                    </td>
                    <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">{row.placement}</td>
                    <td className="py-3 px-3 text-right tabular-nums text-foreground">
                      ${row.current.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold tabular-nums text-foreground">
                      ${row.recommended.toLocaleString()}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-medium tabular-nums whitespace-nowrap ${
                        row.positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {row.change}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-foreground">{row.expectedCost}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-12 overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${row.evidence}%` }} />
                        </div>
                        <span className="tabular-nums text-[11.5px]">{row.evidence}%</span>
                      </div>
                    </td>
                    <td className="py-3 pl-3">
                      <StatusBadge status={row.constraintStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[12px]">
            <span className="font-semibold text-foreground">Total recommended: $70,100</span>
            <span className="text-muted-foreground">
              Nothing is applied to an ad platform until you confirm the allocation.
            </span>
          </div>
        </div>

        {/* Review Allocation Modal */}
        <ModalDialog
          open={reviewOpen}
          onClose={() => setReviewOpen(false)}
          title="Review allocation before applying"
          subtitle="This is a plan for the next review cycle. Nothing is sent to an ad platform until you confirm here."
          maxWidth="max-w-xl"
          footer={
            <>
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium hover:bg-muted"
              >
                Keep reviewing
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="rounded-md bg-primary px-3.5 py-1.5 text-[13px] font-medium text-primary-foreground hover:opacity-95"
              >
                Apply allocation
              </button>
            </>
          }
        >
          <div className="space-y-4 text-[13px]">
            <div className="grid grid-cols-3 gap-3 rounded-md border border-border bg-muted/40 p-3">
              <div>
                <div className="text-[10px] font-semibold uppercase text-muted-foreground">ALLOCATED</div>
                <div className="font-heading text-[16px] font-bold tabular-nums">$70,100</div>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase text-muted-foreground">UNALLOCATED</div>
                <div className="font-heading text-[16px] font-bold tabular-nums">$7,900</div>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase text-muted-foreground">OBJECTIVE</div>
                <div className="text-[12.5px] font-semibold">{selectedObj.label}</div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                INCREASES ({increases.length})
              </div>
              <div className="space-y-1.5">
                {increases.map((r) => (
                  <div key={r.id} className="flex justify-between text-[12.5px]">
                    <span>{r.ad}</span>
                    <span className="tabular-nums text-emerald-600">
                      ${r.current.toLocaleString()} → ${r.recommended.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                REDUCTIONS ({reductions.length})
              </div>
              <div className="space-y-1.5">
                {reductions.map((r) => (
                  <div key={r.id} className="flex justify-between text-[12.5px]">
                    <span>{r.ad}</span>
                    <span className="tabular-nums text-red-600">
                      ${r.current.toLocaleString()} → ${r.recommended.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
