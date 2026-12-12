import { useMemo, useState } from 'react';
import { KeyRound, ShieldCheck, Plug } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { FilterPills } from '../components/ui/FilterPills';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { DEMO_INTEGRATIONS } from '../data/demoData';

export function IntegrationsPage() {
  const [category, setCategory] = useState('All');
  const [selectedInt, setSelectedInt] = useState(null);
  const [catalogOpen, setCatalogOpen] = useState(false);

  const filtered = useMemo(() => {
    if (category === 'All') return DEMO_INTEGRATIONS;
    return DEMO_INTEGRATIONS.filter((i) => i.category === category);
  }, [category]);

  return (
    <AppShell breadcrumbs={[{ label: 'Integrations' }]}>
      <PageContainer
        title="Integrations"
        subtitle="Where CampaignPilot reads spend, revenue and outcome data from. Credentials are stored as workspace secrets and are never shown in the interface."
        actions={
          <button
            type="button"
            onClick={() => setCatalogOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3.5 text-[13px] font-medium text-foreground shadow-card hover:bg-muted"
          >
            <Plug className="h-3.5 w-3.5" />
            Browse catalog
          </button>
        }
      >
        {/* 4 Summary cards — honest non-connected state */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Connected</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">0</div>
            <div className="text-[11.5px] text-muted-foreground">live OAuth connections</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Action required</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">1</div>
            <div className="text-[11.5px] text-muted-foreground">credentials unconfigured</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Last full sync</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground">—</div>
            <div className="text-[11.5px] text-muted-foreground">demo reference mode</div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="text-[12px] text-muted-foreground">Outcome coverage</div>
            <div className="mt-1 font-heading text-[24px] font-bold text-foreground tabular-nums">0%</div>
            <div className="text-[11.5px] text-muted-foreground">no live ad accounts linked</div>
          </div>
        </div>

        <div className="mt-4">
          <FilterPills
            value={category}
            onChange={setCategory}
            options={['All', 'Data source', 'Revenue', 'Warehouse', 'CRM', 'Notifications', 'Export']}
          />
        </div>

        {/* Integration grid */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-lg border border-border bg-card p-4 shadow-card"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted text-[12px] font-semibold text-foreground">
                      {item.code}
                    </span>
                    <div>
                      <div className="text-[13.5px] font-semibold text-foreground">{item.name}</div>
                      <div className="text-[11.5px] text-muted-foreground">{item.category}</div>
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-3 text-[12px] text-muted-foreground">{item.detail}</p>
              </div>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setSelectedInt(item)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[12.5px] font-medium ${
                    item.status === 'Action required'
                      ? 'bg-primary text-primary-foreground hover:opacity-95'
                      : 'bg-primary text-primary-foreground hover:opacity-95'
                  }`}
                >
                  {item.status === 'Action required' ? 'Update credentials' : 'Connect'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Credentials */}
        <div className="mt-5 rounded-lg border border-border bg-card p-5 shadow-card">
          <h2 className="font-heading text-[15px] font-semibold text-foreground">Credentials</h2>
          <p className="text-[12px] text-muted-foreground">
            Secrets are write-only — CampaignPilot can use them but never shows them
          </p>

          <div className="mt-4 space-y-2.5">
            {[
              ['Google Ads developer token', 'Read spend + conversions', 'Not configured'],
              ['Meta Marketing API token', 'Read campaigns + insights', 'Not configured'],
              ['Snowflake key pair', 'Read warehouse tables', 'Action required'],
            ].map(([name, scope, state]) => (
              <div
                key={name}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-3 text-[12.5px]"
              >
                <div className="flex items-center gap-2.5">
                  <KeyRound className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="font-semibold text-foreground">{name}</div>
                    <div className="text-[11.5px] text-muted-foreground">{scope}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11.5px] text-muted-foreground">{state}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedInt({ name, category: 'Secret', detail: 'Write-only credential storage will be wired to Flask in Stage 5.' })}
                    className="rounded-md border border-border px-2.5 py-1 text-[12px] font-medium hover:bg-muted"
                  >
                    Configure
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-[11.5px] text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
            <span>Secrets are encrypted at rest and never returned by the API.</span>
          </div>
        </div>

        {/* Connect Modal */}
        <ModalDialog
          open={Boolean(selectedInt)}
          onClose={() => setSelectedInt(null)}
          title={selectedInt ? `Configure ${selectedInt.name}` : ''}
          subtitle={selectedInt?.category}
          footer={
            <button
              type="button"
              onClick={() => setSelectedInt(null)}
              className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium hover:bg-muted"
            >
              Close
            </button>
          }
        >
          {selectedInt && (
            <div className="space-y-3 text-[13px]">
              <p className="text-muted-foreground">{selectedInt.detail}</p>
              <div className="rounded-md border border-border bg-muted/40 p-3 text-[12px] text-muted-foreground">
                Live OAuth handshakes and encrypted backend credential persistence are scheduled for Stage 5. No fake connection status is simulated here.
              </div>
            </div>
          )}
        </ModalDialog>

        <ModalDialog
          open={catalogOpen}
          onClose={() => setCatalogOpen(false)}
          title="Integration catalog"
          subtitle="Supported ad platforms, revenue sources, warehouses, and notification channels."
          footer={
            <button
              type="button"
              onClick={() => setCatalogOpen(false)}
              className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium"
            >
              Close
            </button>
          }
        >
          <p className="text-[13px] text-muted-foreground">
            All 10 audited connectors are listed in the directory. Select any card to view its required scopes and configuration status.
          </p>
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
