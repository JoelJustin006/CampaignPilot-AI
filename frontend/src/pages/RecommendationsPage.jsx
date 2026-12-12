import { useMemo, useState } from 'react';
import { Eye, Check, X, Sparkles } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { FilterPills } from '../components/ui/FilterPills';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { DEMO_RECOMMENDATIONS } from '../data/demoData';

export function RecommendationsPage() {
  const [items, setItems] = useState(DEMO_RECOMMENDATIONS);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedRec, setSelectedRec] = useState(null);

  const counts = useMemo(() => {
    const open = items.filter((r) => r.status === 'New' || r.status === 'Reviewed').length;
    const critical = items.filter((r) => r.priority === 'Critical' && r.status !== 'Completed' && r.status !== 'Dismissed').length;
    const completed = items.filter((r) => r.status === 'Completed').length;
    const dismissed = items.filter((r) => r.status === 'Dismissed').length;
    return { open, critical, completed, dismissed };
  }, [items]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return items;
    return items.filter((r) => r.status === statusFilter);
  }, [items, statusFilter]);

  function updateStatus(id, nextStatus) {
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r)));
    if (selectedRec?.id === id) {
      setSelectedRec((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }
  }

  return (
    <AppShell breadcrumbs={[{ label: 'AI Recommendations' }]}>
      <PageContainer
        title="AI Recommendations"
        subtitle="Each recommendation carries the evidence behind it, an expected impact and a confidence score. You decide what happens next."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[12px] text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Last analysis 12 minutes ago
          </span>
        }
      >
        {/* 4 Summary cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Open</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">
              {counts.open}
            </div>
            <div className="text-[11.5px] text-muted-foreground">awaiting review</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Critical</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">
              {counts.critical}
            </div>
            <div className="text-[11.5px] text-muted-foreground">act this week</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Completed</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">
              {counts.completed}
            </div>
            <div className="text-[11.5px] text-muted-foreground">applied and logged</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Dismissed</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">
              {counts.dismissed}
            </div>
            <div className="text-[11.5px] text-muted-foreground">kept for the record</div>
          </div>
        </div>

        {/* Filter pills */}
        <div className="mt-4">
          <FilterPills
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: 'All', value: 'All', count: items.length },
              { label: 'New', value: 'New' },
              { label: 'Reviewed', value: 'Reviewed' },
              { label: 'Completed', value: 'Completed' },
              { label: 'Dismissed', value: 'Dismissed' },
            ]}
          />
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No recommendations in this status"
              description="Switch the filter pill to inspect other recommendations."
            />
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col justify-between rounded-lg border border-border bg-card p-4 shadow-card"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          rec.priority === 'Critical'
                            ? 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                            : rec.priority === 'High'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                            : 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300'
                        }`}
                      >
                        {rec.priority}
                      </span>
                      <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                        {rec.category}
                      </span>
                    </div>
                    <StatusBadge status={rec.status} />
                  </div>

                  <h3 className="mt-2.5 font-heading text-[14.5px] font-semibold text-foreground">
                    {rec.title}
                  </h3>
                  <div className="text-[12px] text-muted-foreground">{rec.campaign}</div>
                  <p className="mt-2 text-[12.5px] text-muted-foreground line-clamp-2">
                    {rec.summary}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 text-[12px]">
                    <div>
                      <span className="text-muted-foreground">Impact </span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {rec.impact}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-muted-foreground">Confidence </span>
                      <span className="font-semibold text-foreground tabular-nums">
                        {rec.confidence}%
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${rec.confidence}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  <button
                    type="button"
                    onClick={() => setSelectedRec(rec)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-[12px] font-medium text-foreground hover:bg-muted"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Review evidence
                  </button>
                  {rec.status !== 'Completed' && rec.status !== 'Dismissed' && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateStatus(rec.id, 'Completed')}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-foreground hover:bg-muted"
                      >
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Mark complete
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(rec.id, 'Dismissed')}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                        Dismiss
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Review Evidence Modal */}
        <ModalDialog
          open={Boolean(selectedRec)}
          onClose={() => setSelectedRec(null)}
          title={selectedRec?.title}
          subtitle={
            selectedRec
              ? `${selectedRec.category} · ${selectedRec.campaign} · ${selectedRec.time}`
              : ''
          }
          maxWidth="max-w-xl"
          footer={
            selectedRec && (
              <>
                <button
                  type="button"
                  onClick={() => updateStatus(selectedRec.id, 'Dismissed')}
                  className="rounded-md border border-border px-3 py-1.5 text-[13px] font-medium text-muted-foreground hover:bg-muted"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(selectedRec.id, 'Completed')}
                  className="rounded-md bg-primary px-3.5 py-1.5 text-[13px] font-medium text-primary-foreground hover:opacity-95"
                >
                  Mark complete
                </button>
              </>
            )
          }
        >
          {selectedRec && (
            <div className="space-y-4 text-[13px]">
              <div className="grid grid-cols-2 gap-3 rounded-md border border-border bg-muted/40 p-3">
                <div>
                  <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                    EXPECTED IMPACT
                  </div>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {selectedRec.impact}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                    CONFIDENCE
                  </div>
                  <div className="font-semibold text-foreground tabular-nums">
                    {selectedRec.confidence}%
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  SUPPORTING EVIDENCE
                </div>
                <ul className="list-disc space-y-1.5 pl-4 text-foreground">
                  {selectedRec.evidence.map((ev) => (
                    <li key={ev}>{ev}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  WHY THIS MATTERS
                </div>
                <p className="text-muted-foreground">{selectedRec.why}</p>
              </div>

              <div className="rounded-md border border-border bg-secondary/50 p-3">
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-secondary-foreground">
                  SUGGESTED ACTION
                </div>
                <p className="mt-1 font-medium text-foreground">{selectedRec.suggestedAction}</p>
              </div>
            </div>
          )}
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
