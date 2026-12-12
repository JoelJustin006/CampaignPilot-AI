import { useEffect, useState } from 'react';
import { Database, Upload, CheckCircle2, AlertTriangle, Image as ImageIcon } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { StatusBadge } from '../components/ui/StatusBadge';
import { listDatasets, uploadDatasetCsv } from '../services/api';
import { useDataContext } from '../context/DataContext';

export function DatasetsPage() {
  const { refreshDataContext } = useDataContext();
  const [datasets, setDatasets] = useState([]);
  const [error, setError] = useState(null);

  async function refresh() {
    try {
      setDatasets(await listDatasets());
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('name', file.name);
    try {
      await uploadDatasetCsv(fd);
      await refresh();
      await refreshDataContext();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AppShell breadcrumbs={[{ label: 'Datasets' }]}>
      <PageContainer
        title="Dataset Management"
        subtitle="Inspect registered CSV inputs, SQLite evidence databases, campaign briefs, and local media asset directories."
        actions={
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground shadow-card hover:opacity-95">
            <Upload className="h-3.5 w-3.5" />
            Upload CSV
            <input type="file" accept=".csv" onChange={handleUpload} className="hidden" />
          </label>
        }
      >
        {error && (
          <div className="mb-4 rounded-md border border-destructive/30 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {datasets.map((ds) => {
            const summary = ds.validation_summary || {};
            return (
              <div key={ds.id} className="rounded-lg border border-border bg-card p-5 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                      <Database className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[15px] font-semibold text-foreground">
                        {ds.name}
                      </h2>
                      <p className="text-[12px] text-muted-foreground">
                        ID: {ds.id} · Source: {ds.source_type} · {ds.case_count} cases · {ds.campaign_count} campaigns
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={ds.validation_status === 'valid' ? 'Healthy' : 'Watch'} />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3 text-[12px]">
                  <div className="rounded-md border border-border bg-background/60 p-3">
                    <div className="font-semibold text-foreground">SQLite Evidence Tables</div>
                    <div className="mt-2 space-y-1">
                      {(summary.sqlite_files || []).map((sf) => (
                        <div key={sf.file} className="flex items-center justify-between">
                          <span className="font-mono text-[11px]">{sf.file}</span>
                          {sf.exists ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-md border border-border bg-background/60 p-3">
                    <div className="font-semibold text-foreground">Campaign Briefs &amp; Paths</div>
                    <div className="mt-2 space-y-1.5 text-muted-foreground">
                      <div>
                        Briefs discovered: <strong className="text-foreground">{summary.brief_count ?? 0}</strong>
                      </div>
                      <div className="truncate" title={ds.csv_path}>
                        CSV: <span className="font-mono text-[11px]">{ds.csv_path}</span>
                      </div>
                      <div className="truncate" title={ds.dataset_dir}>
                        Dataset dir: <span className="font-mono text-[11px]">{ds.dataset_dir}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-md border border-border bg-background/60 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">Local Media Inventory</span>
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <ImageIcon className="h-3.5 w-3.5" />
                        {summary.media_count ?? 0} files
                      </span>
                    </div>
                    <div className="mt-2 max-h-32 space-y-1 overflow-auto font-mono text-[11px] text-muted-foreground">
                      {(summary.media_sample || []).map((m) => (
                        <div key={m} className="truncate">
                          {m}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </PageContainer>
    </AppShell>
  );
}
