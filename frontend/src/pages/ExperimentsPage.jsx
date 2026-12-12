import { useMemo, useState } from 'react';
import { Plus, ArrowUpRight } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { FilterPills } from '../components/ui/FilterPills';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { DEMO_EXPERIMENTS } from '../data/demoData';

export function ExperimentsPage() {
  const [experiments, setExperiments] = useState(DEMO_EXPERIMENTS);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedExp, setSelectedExp] = useState(null);
  const [newOpen, setNewOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return experiments;
    return experiments.filter((e) => e.status === statusFilter);
  }, [experiments, statusFilter]);

  function handleCreate(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setExperiments((prev) => [
      {
        id: `exp-${Date.now()}`,
        title: newTitle.trim(),
        campaign: 'Prospecting — Q4 Broad Reach',
        window: 'Dec 12 – Dec 26, 2026',
        status: 'Running',
        controlName: 'Control — Baseline',
        controlMetric: '0.0',
        controlOutcomes: '0 outcomes',
        treatmentName: 'Treatment — Variant B',
        treatmentMetric: '0.0',
        treatmentOutcomes: '0 outcomes',
        effect: '0.0%',
        effectPositive: true,
        ci: '[pending]',
        confidence: '0%',
        note: 'Draft experiment created locally. Sample collection has not started.',
        sample: '0 / 20,000',
      },
      ...prev,
    ]);
    setNewTitle('');
    setNewOpen(false);
  }

  return (
    <AppShell breadcrumbs={[{ label: 'A/B Experiments' }]}>
      <PageContainer
        title="A/B Experiments"
        subtitle="Every test with its control, treatment, reporting window and guardrails — and an honest verdict on what the data supports."
        actions={
          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground shadow-card hover:opacity-95"
          >
            <Plus className="h-3.5 w-3.5" />
            New experiment
          </button>
        }
      >
        {/* 4 Summary cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Running</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">1</div>
            <div className="text-[11.5px] text-muted-foreground">collecting sample</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Completed</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">1</div>
            <div className="text-[11.5px] text-muted-foreground">conclusive</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Needs attention</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">4</div>
            <div className="text-[11.5px] text-muted-foreground">invalid or inconclusive</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Total this quarter</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">
              {experiments.length}
            </div>
            <div className="text-[11.5px] text-muted-foreground">across 4 campaigns</div>
          </div>
        </div>

        {/* Filter pills */}
        <div className="mt-4">
          <FilterPills
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              'All',
              'Running',
              'Completed',
              'Inconclusive',
              'Insufficient sample',
              'Secondary metric violation',
              'Invalid comparison',
            ]}
          />
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No experiments in this view"
              description="Switch the filter or launch a controlled test to measure the change."
            />
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filtered.map((ex) => (
              <div
                key={ex.id}
                className="flex flex-col justify-between rounded-lg border border-border bg-card p-5 shadow-card"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-heading text-[15px] font-semibold text-foreground">
                        {ex.title}
                      </h2>
                      <p className="text-[12px] text-muted-foreground">
                        {ex.campaign} · {ex.window}
                      </p>
                    </div>
                    <StatusBadge status={ex.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-md border border-border bg-background/60 p-3">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                        CONTROL
                      </div>
                      <div className="mt-0.5 text-[12px] font-medium text-foreground">
                        {ex.controlName}
                      </div>
                      <div className="mt-1 font-heading text-[20px] font-bold text-foreground tabular-nums">
                        {ex.controlMetric}
                      </div>
                      <div className="text-[11px] text-muted-foreground">{ex.controlOutcomes}</div>
                    </div>

                    <div className="rounded-md border border-border bg-background/60 p-3">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                        TREATMENT
                      </div>
                      <div className="mt-0.5 text-[12px] font-medium text-foreground">
                        {ex.treatmentName}
                      </div>
                      <div className="mt-1 font-heading text-[20px] font-bold text-foreground tabular-nums">
                        {ex.treatmentMetric}
                      </div>
                      <div className="text-[11px] text-muted-foreground">{ex.treatmentOutcomes}</div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 border-y border-border py-2.5 text-[12px]">
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                        EFFECT ESTIMATE
                      </div>
                      <div className="mt-0.5 font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {ex.effect}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                        95% INTERVAL
                      </div>
                      <div className="mt-0.5 font-medium text-foreground tabular-nums">{ex.ci}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                        CONFIDENCE
                      </div>
                      <div className="mt-0.5 font-semibold text-foreground tabular-nums">
                        {ex.confidence}
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-[12.5px] text-muted-foreground">{ex.note}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[12px]">
                  <span className="text-muted-foreground tabular-nums">Sample {ex.sample}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedExp(ex)}
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    Open comparison
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Comparison Modal */}
        <ModalDialog
          open={Boolean(selectedExp)}
          onClose={() => setSelectedExp(null)}
          title={selectedExp?.title}
          subtitle={selectedExp ? `${selectedExp.campaign} · ${selectedExp.window}` : ''}
          footer={
            <button
              type="button"
              onClick={() => setSelectedExp(null)}
              className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium hover:bg-muted"
            >
              Close
            </button>
          }
        >
          {selectedExp && (
            <div className="space-y-4 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={selectedExp.status} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-md border border-border p-3">
                  <div className="text-[11px] font-semibold text-muted-foreground">
                    {selectedExp.controlName}
                  </div>
                  <div className="mt-1 font-heading text-[20px] font-bold tabular-nums">
                    {selectedExp.controlMetric}
                  </div>
                  <div className="text-[11.5px] text-muted-foreground">
                    {selectedExp.controlOutcomes}
                  </div>
                </div>
                <div className="rounded-md border border-border p-3">
                  <div className="text-[11px] font-semibold text-muted-foreground">
                    {selectedExp.treatmentName}
                  </div>
                  <div className="mt-1 font-heading text-[20px] font-bold tabular-nums">
                    {selectedExp.treatmentMetric}
                  </div>
                  <div className="text-[11.5px] text-muted-foreground">
                    {selectedExp.treatmentOutcomes}
                  </div>
                </div>
              </div>
              <div className="rounded-md border border-border bg-muted/40 p-3">
                <div className="font-semibold text-foreground">Statistical Verdict</div>
                <p className="mt-1 text-muted-foreground">{selectedExp.note}</p>
              </div>
            </div>
          )}
        </ModalDialog>

        {/* New Experiment Modal */}
        <ModalDialog
          open={newOpen}
          onClose={() => setNewOpen(false)}
          title="New A/B experiment"
          footer={
            <>
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="new-exp-form"
                className="rounded-md bg-primary px-3.5 py-1.5 text-[13px] font-medium text-primary-foreground"
              >
                Create experiment
              </button>
            </>
          }
        >
          <form id="new-exp-form" onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="mb-1 block text-[12.5px] font-medium">Experiment title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Video hook: 3s product reveal vs. creator intro"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-[13px]"
              />
            </div>
          </form>
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
