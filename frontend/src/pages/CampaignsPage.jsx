import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Plus, Search, ArrowUpRight } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { DataTable } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { MiniSparkline } from '../components/charts/MiniSparkline';
import { DEMO_CAMPAIGNS } from '../data/demoData';

const PAGE_SIZE = 8;

export function CampaignsPage() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState(DEMO_CAMPAIGNS);
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortKey, setSortKey] = useState('spend');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPlatform, setNewPlatform] = useState('Meta');
  const [newBudget, setNewBudget] = useState('15000');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaigns
      .filter((c) => {
        if (platform !== 'All' && c.platform !== platform) return false;
        if (status !== 'All' && c.status !== status) return false;
        if (
          q &&
          !c.name.toLowerCase().includes(q) &&
          !c.platform.toLowerCase().includes(q) &&
          !c.objective.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        if (typeof av === 'number' && typeof bv === 'number') {
          return sortDir === 'asc' ? av - bv : bv - av;
        }
        return sortDir === 'asc'
          ? String(av).localeCompare(String(bv))
          : String(bv).localeCompare(String(av));
      });
  }, [campaigns, query, platform, status, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  function handleCreate(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    const item = {
      id: `cmp-${Date.now()}`,
      name: newName.trim(),
      platform: newPlatform,
      objective: 'Confirmed purchase',
      creativesCount: 1,
      spend: 0,
      budget: Number(newBudget) || 15000,
      outcomes: 0,
      cpo: 0,
      roas: 0,
      status: 'Draft',
      updated: 'Just now',
      owner: 'Priya Raghavan',
      started: 'Dec 12, 2026',
      healthScore: 80,
      trend: [10, 10, 10, 10, 10, 10],
    };
    setCampaigns((prev) => [item, ...prev]);
    setNewOpen(false);
    setNewName('');
    setPage(1);
  }

  function handleExport() {
    const rows = [
      ['ID', 'Campaign', 'Platform', 'Objective', 'Spend', 'Budget', 'Outcomes', 'CPO', 'Status'],
      ...filtered.map((c) => [c.id, c.name, c.platform, c.objective, c.spend, c.budget, c.outcomes, c.cpo, c.status]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campaignpilot-campaigns-sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  const columns = [
    {
      key: 'name',
      label: 'Campaign',
      sortable: true,
      render: (row) => (
        <div>
          <div className="inline-flex items-center gap-1 font-medium text-foreground group-hover:text-primary">
            {row.name}
            <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div className="text-[11.5px] text-muted-foreground">
            {row.platform} · {row.objective} · {row.creativesCount} creatives
          </div>
        </div>
      ),
    },
    {
      key: 'spend',
      label: 'Budget / Spend',
      align: 'right',
      sortable: true,
      render: (row) => {
        const pct = row.budget > 0 ? Math.round((row.spend / row.budget) * 100) : 0;
        return (
          <div>
            <div className="font-semibold text-foreground">${row.spend.toLocaleString()}</div>
            <div className="text-[11.5px] text-muted-foreground">
              of ${row.budget.toLocaleString()} · {pct}%
            </div>
          </div>
        );
      },
    },
    {
      key: 'outcomes',
      label: 'Outcomes',
      align: 'right',
      sortable: true,
      render: (row) => row.outcomes.toLocaleString(),
    },
    {
      key: 'cpo',
      label: 'Cost per outcome',
      align: 'right',
      sortable: true,
      render: (row) => `$${row.cpo.toFixed(2)}`,
    },
    {
      key: 'trend',
      label: 'Trend',
      render: (row) => (
        <MiniSparkline
          values={row.trend}
          color={row.status === 'Paused' ? 'hsl(var(--muted-foreground))' : 'hsl(var(--chart-1))'}
        />
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'updated',
      label: 'Updated',
      align: 'right',
      render: (row) => <span className="text-[12px] text-muted-foreground">{row.updated}</span>,
    },
  ];

  return (
    <AppShell breadcrumbs={[{ label: 'Campaigns' }]}>
      <PageContainer
        title="Campaigns"
        subtitle="Every campaign in one place, with spend, confirmed outcomes and cost per outcome side by side."
        actions={
          <>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3.5 text-[13px] font-medium text-foreground shadow-card hover:bg-muted"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <button
              type="button"
              onClick={() => setNewOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground shadow-card hover:opacity-95"
            >
              <Plus className="h-3.5 w-3.5" />
              New campaign
            </button>
          </>
        }
      >
        <div className="rounded-lg border border-border bg-card p-4 shadow-card">
          {/* Filter controls */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by campaign, platform or objective..."
                className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={platform}
                onChange={(e) => {
                  setPlatform(e.target.value);
                  setPage(1);
                }}
                className="h-9 rounded-md border border-input bg-background px-3 text-[13px] text-foreground"
              >
                <option value="All">All platforms</option>
                <option value="Google">Google</option>
                <option value="Meta">Meta</option>
                <option value="TikTok">TikTok</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="YouTube">YouTube</option>
              </select>

              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="h-9 rounded-md border border-input bg-background px-3 text-[13px] text-foreground"
              >
                <option value="All">All statuses</option>
                <option value="Active">Active</option>
                <option value="Learning">Learning</option>
                <option value="Paused">Paused</option>
                <option value="Completed">Completed</option>
                <option value="Draft">Draft</option>
              </select>

              <select
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-[13px] text-foreground"
              >
                <option value="spend">Sort: spend</option>
                <option value="outcomes">Sort: outcomes</option>
                <option value="cpo">Sort: cost per outcome</option>
                <option value="name">Sort: name</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted-foreground">
            <span>
              Showing <strong className="text-foreground">{paged.length}</strong> of{' '}
              <strong className="text-foreground">{filtered.length}</strong> campaigns
            </span>
            <span>Click a column header to sort · row opens campaign detail</span>
          </div>

          <div className="mt-2">
            <DataTable
              columns={columns}
              data={paged}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
              onRowClick={(row) => navigate(`/campaigns/${row.id}`)}
              emptyTitle="No campaigns match these filters"
              emptyDescription="Clear search or reset platform/status filters to view all sample campaigns."
            />
          </div>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[12.5px]">
            <span className="text-muted-foreground">
              Page {safePage} of {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-md border border-border px-3 py-1 text-[12.5px] font-medium text-foreground disabled:opacity-45 hover:bg-muted"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => {
                const n = idx + 1;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={`h-7 w-7 rounded-full text-[12.5px] font-medium ${
                      n === safePage
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-md border border-border px-3 py-1 text-[12.5px] font-medium text-foreground disabled:opacity-45 hover:bg-muted"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <ModalDialog
          open={newOpen}
          onClose={() => setNewOpen(false)}
          title="New campaign"
          subtitle="Create a draft campaign in the illustrative workspace."
          footer={
            <>
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium text-foreground hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="campaigns-new-form"
                className="rounded-md bg-primary px-3.5 py-1.5 text-[13px] font-medium text-primary-foreground hover:opacity-95"
              >
                Create campaign
              </button>
            </>
          }
        >
          <form id="campaigns-new-form" onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-1 block text-[12.5px] font-medium text-foreground">
                Campaign name
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Q1 Brand Awareness"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-[13px] text-foreground"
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
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-[13px] text-foreground"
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
                  Budget ($)
                </label>
                <input
                  type="number"
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-[13px] text-foreground"
                />
              </div>
            </div>
          </form>
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
