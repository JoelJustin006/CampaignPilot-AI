import { useMemo, useState } from 'react';
import { FileText, Plus, Download, Send } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { ModalDialog } from '../components/ui/ModalDialog';
import { SpendOutcomesChart } from '../components/charts/SpendOutcomesChart';
import { DEMO_REPORTS, DEMO_DAILY_SERIES, DEMO_CAMPAIGNS } from '../data/demoData';

export function ReportsPage() {
  const [reports, setReports] = useState(DEMO_REPORTS);
  const [typeFilter, setTypeFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(DEMO_REPORTS[0].id);
  const [newOpen, setNewOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [toast, setToast] = useState(null);

  const filtered = useMemo(() => {
    if (typeFilter === 'All') return reports;
    return reports.filter((r) => r.type === typeFilter);
  }, [reports, typeFilter]);

  const activeReport = reports.find((r) => r.id === selectedId) || filtered[0] || reports[0];

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function handleExportCsv() {
    const rows = [
      ['Report', 'Range', 'Spend', 'Outcomes', 'CPO', 'Net Value'],
      [activeReport.title, activeReport.range, activeReport.spend, activeReport.outcomes, activeReport.cpo, activeReport.netValue],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeReport.id}-sample.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${activeReport.title} CSV.`);
  }

  function handleCreate(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item = {
      id: `rep-${Date.now()}`,
      title: newTitle.trim(),
      type: 'Campaign performance',
      pages: 4,
      range: 'Dec 1 – Dec 12, 2026',
      updated: 'updated Just now',
      author: 'Priya Raghavan',
      schedule: 'On demand',
      spend: '$284,320',
      outcomes: '6,842',
      cpo: '$41.56',
      netValue: '$612,480',
    };
    setReports((prev) => [item, ...prev]);
    setSelectedId(item.id);
    setNewTitle('');
    setNewOpen(false);
  }

  return (
    <AppShell breadcrumbs={[{ label: 'Reports' }]}>
      <PageContainer
        title="Reports"
        subtitle="Saved views you can preview, filter and export — campaign performance, budgets, experiments, creative and AI decisions."
        actions={
          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground shadow-card hover:opacity-95"
          >
            <Plus className="h-3.5 w-3.5" />
            New report
          </button>
        }
      >
        {toast && (
          <div className="mb-4 rounded-md border border-primary/20 bg-secondary px-4 py-2.5 text-[13px] font-medium text-secondary-foreground">
            {toast}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Report Library */}
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-[15px] font-semibold text-foreground">
                  Report library
                </h2>
                <p className="text-[12px] text-muted-foreground">{filtered.length} reports</p>
              </div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-8 rounded-md border border-input bg-background px-2.5 text-[12px]"
              >
                <option value="All">All types</option>
                <option value="Campaign performance">Campaign performance</option>
                <option value="Budget">Budget</option>
                <option value="Creative">Creative</option>
                <option value="Experiment">Experiment</option>
                <option value="AI decisions">AI decisions</option>
              </select>
            </div>

            <div className="mt-3 space-y-2">
              {filtered.map((rep) => {
                const selected = rep.id === activeReport.id;
                return (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => setSelectedId(rep.id)}
                    className={`flex w-full items-start gap-2.5 rounded-md border p-3 text-left transition-colors ${
                      selected
                        ? 'border-primary bg-secondary/50'
                        : 'border-border bg-background/40 hover:bg-muted/60'
                    }`}
                  >
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold text-foreground">
                        {rep.title}
                      </div>
                      <div className="text-[11.5px] text-muted-foreground">
                        {rep.type} · {rep.pages} pages
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {rep.range} · {rep.updated}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Report Preview + Delivery Schedule */}
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-lg border border-border bg-card p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-heading text-[16px] font-semibold text-foreground">
                    {activeReport.title}
                  </h2>
                  <p className="text-[12px] text-muted-foreground">
                    {activeReport.type} · {activeReport.author} · {activeReport.schedule}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-[12.5px] font-medium hover:bg-muted"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-[12.5px] font-medium hover:bg-muted"
                  >
                    <Download className="h-3.5 w-3.5" />
                    CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => notify(`Queued “${activeReport.title}” for workspace delivery (demo).`)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-[12.5px] font-medium text-primary-foreground hover:opacity-95"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-border bg-background/60 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    REPORT PREVIEW
                  </span>
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
                    {activeReport.schedule}
                  </span>
                </div>
                <div className="mt-1 font-heading text-[18px] font-bold text-foreground">
                  {activeReport.title}
                </div>
                <div className="text-[12px] text-muted-foreground">
                  {activeReport.type} · {activeReport.range} · prepared by {activeReport.author}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    ['SPEND', activeReport.spend],
                    ['OUTCOMES', activeReport.outcomes],
                    ['COST / OUTCOME', activeReport.cpo],
                    ['NET VALUE', activeReport.netValue],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-md border border-border bg-card p-2.5">
                      <div className="text-[10px] font-semibold uppercase text-muted-foreground">{k}</div>
                      <div className="mt-0.5 font-heading text-[16px] font-bold tabular-nums">{v}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-4">
                  <SpendOutcomesChart data={DEMO_DAILY_SERIES} height={190} />
                </div>

                <div className="mt-4">
                  <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    CAMPAIGN SUMMARY
                  </div>
                  <table className="w-full text-left text-[12px]">
                    <thead>
                      <tr className="border-b border-border text-[10px] uppercase text-muted-foreground">
                        <th className="py-1.5">Campaign</th>
                        <th className="py-1.5 text-right">Spend</th>
                        <th className="py-1.5 text-right">Outcomes</th>
                        <th className="py-1.5 text-right">Cost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {DEMO_CAMPAIGNS.slice(0, 4).map((c) => (
                        <tr key={c.id}>
                          <td className="py-1.5 font-medium">{c.name}</td>
                          <td className="py-1.5 text-right tabular-nums">${c.spend.toLocaleString()}</td>
                          <td className="py-1.5 text-right tabular-nums">{c.outcomes.toLocaleString()}</td>
                          <td className="py-1.5 text-right tabular-nums">${c.cpo.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 text-[11px] text-muted-foreground">
                  Page 1 of {activeReport.pages} · generated from illustrative sample data · CampaignPilot AI
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-5 shadow-card">
              <h2 className="font-heading text-[15px] font-semibold text-foreground">
                Delivery schedule
              </h2>
              <p className="text-[12px] text-muted-foreground">Who receives this report and when</p>

              <div className="mt-3 space-y-2.5">
                {[
                  ['PR', 'Priya Raghavan', 'Owner', 'Email + Slack'],
                  ['DO', 'Daniel Okafor', 'Admin', 'Email'],
                  ['MV', 'Mara Voss', 'Analyst', 'Slack #growth-alerts'],
                ].map(([init, name, role, channel]) => (
                  <div
                    key={name}
                    className="flex items-center justify-between rounded-md border border-border p-3 text-[12.5px]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground">
                        {init}
                      </span>
                      <div>
                        <div className="font-semibold text-foreground">{name}</div>
                        <div className="text-[11px] text-muted-foreground">{role}</div>
                      </div>
                    </div>
                    <span className="text-muted-foreground">{channel}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <ModalDialog
          open={newOpen}
          onClose={() => setNewOpen(false)}
          title="New report"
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
                form="new-report-form"
                className="rounded-md bg-primary px-3.5 py-1.5 text-[13px] font-medium text-primary-foreground"
              >
                Create report
              </button>
            </>
          }
        >
          <form id="new-report-form" onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="mb-1 block text-[12.5px] font-medium">Report title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Q1 Executive Marketing Summary"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-[13px]"
              />
            </div>
          </form>
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
