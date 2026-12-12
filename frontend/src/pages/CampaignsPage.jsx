import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowUpRight } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { LiveContextBanner } from '../components/common/LiveContextBanner';
import { DataTable } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { useLiveQuery } from '../hooks/useLiveData';
import { fetchCampaigns } from '../services/campaignDataService';

const PAGE_SIZE = 10;

export function CampaignsPage() {
  const navigate = useNavigate();
  const { data, loading, error } = useLiveQuery(fetchCampaigns);
  const [query, setQuery] = useState('');
  const [objective, setObjective] = useState('All');
  const [sortKey, setSortKey] = useState('campaign_id');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);

  const campaigns = data?.campaigns || [];
  const objectivesList = useMemo(
    () => Array.from(new Set(campaigns.map((c) => c.primary_objective).filter(Boolean))),
    [campaigns]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaigns
      .filter((c) => {
        if (objective !== 'All' && c.primary_objective !== objective) return false;
        if (
          q &&
          !c.campaign_name.toLowerCase().includes(q) &&
          !c.campaign_id.toLowerCase().includes(q) &&
          !(c.brand || '').toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const av = a[sortKey] ?? '';
        const bv = b[sortKey] ?? '';
        if (typeof av === 'number' && typeof bv === 'number') {
          return sortDir === 'asc' ? av - bv : bv - av;
        }
        return sortDir === 'asc'
          ? String(av).localeCompare(String(bv))
          : String(bv).localeCompare(String(av));
      });
  }, [campaigns, query, objective, sortKey, sortDir]);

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

  const columns = [
    {
      key: 'campaign_name',
      label: 'Campaign',
      sortable: true,
      render: (row) => (
        <div>
          <div className="inline-flex items-center gap-1 font-medium text-foreground">
            {row.campaign_name}
            <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div className="text-[11.5px] text-muted-foreground">
            {row.campaign_id} · {row.brief_file || 'No brief'} · {row.client_ad_count} client ads
          </div>
        </div>
      ),
    },
    {
      key: 'primary_objective',
      label: 'Objective',
      sortable: true,
      render: (row) => (
        <span className="text-[12px] text-foreground">{row.primary_objective || '—'}</span>
      ),
    },
    {
      key: 'case_count',
      label: 'Cases',
      align: 'right',
      sortable: true,
      render: (row) => row.case_count,
    },
    {
      key: 'total_request_budget_usd',
      label: 'Request Budget',
      align: 'right',
      sortable: true,
      render: (row) => `$${(row.total_request_budget_usd || 0).toLocaleString()}`,
    },
    {
      key: 'allocated_usd',
      label: 'Allocated',
      align: 'right',
      sortable: true,
      render: (row) =>
        row.allocated_usd !== null ? `$${row.allocated_usd.toLocaleString()}` : '—',
    },
    {
      key: 'historical_spend_usd',
      label: 'Hist. Spend',
      align: 'right',
      sortable: true,
      render: (row) => `$${(row.historical_spend_usd || 0).toLocaleString()}`,
    },
    {
      key: 'data_completeness',
      label: 'Completeness',
      render: (row) => (
        <StatusBadge status={row.data_completeness === 'complete' ? 'Healthy' : 'Watch'} />
      ),
    },
  ];

  return (
    <AppShell breadcrumbs={[{ label: 'Campaigns' }]}>
      <PageContainer
        title="Campaigns"
        subtitle="Actual campaign inventory derived from campaign_briefs/, marketing_requests.csv, and SQLite evidence tables."
      >
        <LiveContextBanner provenance={data?.provenance} />

        {error && (
          <div className="mb-4 rounded-md border border-destructive/30 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : (
          <div className="rounded-lg border border-border bg-card p-4 shadow-card">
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
                  placeholder="Search by campaign name, brand, or campaign_id..."
                  className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-[13px]"
                />
              </div>

              <select
                value={objective}
                onChange={(e) => {
                  setObjective(e.target.value);
                  setPage(1);
                }}
                className="h-9 rounded-md border border-input bg-background px-3 text-[13px]"
              >
                <option value="All">All objectives</option>
                {objectivesList.map((obj) => (
                  <option key={obj} value={obj}>
                    {obj}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 flex items-center justify-between text-[12px] text-muted-foreground">
              <span>
                Showing <strong className="text-foreground">{paged.length}</strong> of{' '}
                <strong className="text-foreground">{filtered.length}</strong> campaigns
              </span>
              <span>Click a row to inspect brief, cases, and agent decisions</span>
            </div>

            <div className="mt-2">
              <DataTable
                columns={columns}
                data={paged}
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={handleSort}
                onRowClick={(row) => navigate(`/campaigns/${row.campaign_id}`)}
              />
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[12.5px]">
              <span className="text-muted-foreground">
                Page {safePage} of {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-md border border-border px-3 py-1 font-medium disabled:opacity-45 hover:bg-muted"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-md border border-border px-3 py-1 font-medium disabled:opacity-45 hover:bg-muted"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}
