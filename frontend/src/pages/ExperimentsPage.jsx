import { useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { LiveContextBanner } from '../components/common/LiveContextBanner';
import { FilterPills } from '../components/ui/FilterPills';
import { StatusBadge } from '../components/ui/StatusBadge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { useLiveQuery } from '../hooks/useLiveData';
import { fetchExperiments } from '../services/campaignDataService';

export function ExperimentsPage() {
  const { data, loading, error } = useLiveQuery(fetchExperiments);
  const [view, setView] = useState('recorded');

  const recorded = data?.experiments || [];
  const agentComps = data?.agent_comparisons || [];

  return (
    <AppShell breadcrumbs={[{ label: 'A/B Experiments' }]}>
      <PageContainer
        title="A/B Experiments"
        subtitle="Recorded comparison designs from ab_tests.sqlite and persisted agent comparisons_json."
      >
        <LiveContextBanner provenance="ab_tests.sqlite + Agent Run comparisons_json" />

        {error && (
          <div className="mb-4 rounded-md border border-destructive/30 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <>
            <div className="mb-4">
              <FilterPills
                value={view}
                onChange={setView}
                options={[
                  { label: 'Recorded A/B Tests', value: 'recorded', count: recorded.length },
                  { label: 'Agent Comparisons', value: 'agent', count: data?.agent_comparisons_count || 0 },
                ]}
              />
            </div>

            {view === 'recorded' ? (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {recorded.map((ex) => (
                  <div key={ex.comparison_id} className="rounded-lg border border-border bg-card p-5 shadow-card">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-heading text-[15px] font-semibold text-foreground">
                          {ex.comparison_id}
                        </h2>
                        <p className="text-[12px] text-muted-foreground">
                          Method: {ex.assignment_method} · Reported {ex.reported_on}
                        </p>
                      </div>
                      <StatusBadge status="Completed" />
                    </div>
                    <div className="mt-3 space-y-1.5 text-[12.5px]">
                      <div><strong className="text-foreground">Arms:</strong> {ex.arms.join(', ')} ({ex.delivery_count} deliveries)</div>
                      <div><strong className="text-foreground">Changed:</strong> {ex.changed_element}</div>
                      <div><strong className="text-foreground">Held fixed:</strong> {ex.held_fixed}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {agentComps.map((c, idx) => (
                  <div key={idx} className="rounded-lg border border-border bg-card p-5 shadow-card text-[12.5px]">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-primary">
                        {c.case_id} · {c.comparison_id || 'Proposed test'}
                      </span>
                      <StatusBadge status={c.status === 'analyzed' ? 'Completed' : 'Running'} />
                    </div>
                    <p className="mt-2 text-foreground">{c.finding || c.decision_rule}</p>
                    <div className="mt-2 text-[11.5px] text-muted-foreground">
                      Arms: {(c.arms || []).join(' vs. ')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </PageContainer>
    </AppShell>
  );
}
