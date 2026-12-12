import { Link } from 'react-router-dom';
import { Database, Bot, ShieldCheck } from 'lucide-react';
import { useDataContext } from '../../context/DataContext';

export function LiveContextBanner({ provenance }) {
  const {
    datasets,
    selectedDatasetId,
    setSelectedDatasetId,
    completedRunsForDataset,
    selectedRunId,
    setSelectedRunId,
    latestEvalForRun,
  } = useDataContext();

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-2.5 text-[12px] shadow-card">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <Database className="h-3.5 w-3.5 text-primary" />
          <span className="font-medium text-foreground">Dataset:</span>
          <select
            aria-label="Active dataset"
            value={selectedDatasetId}
            onChange={(e) => setSelectedDatasetId(e.target.value)}
            className="h-7 rounded border border-input bg-background px-2 text-[12px] text-foreground"
          >
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </span>

        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <Bot className="h-3.5 w-3.5 text-primary" />
          <span className="font-medium text-foreground">Run:</span>
          {completedRunsForDataset.length > 0 ? (
            <select
              aria-label="Active agent run"
              value={selectedRunId}
              onChange={(e) => setSelectedRunId(e.target.value)}
              className="h-7 rounded border border-input bg-background px-2 font-mono text-[11.5px] text-foreground"
            >
              {completedRunsForDataset.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.id} ({r.completed_cases}/{r.total_cases})
                </option>
              ))}
            </select>
          ) : (
            <Link to="/agent" className="font-medium text-primary hover:underline">
              No completed run — Run Agent
            </Link>
          )}
        </span>

        {latestEvalForRun && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <ShieldCheck className="h-3 w-3" />
            Eval {latestEvalForRun.passed_cases}/{latestEvalForRun.total_cases} PASS
          </span>
        )}
      </div>

      {provenance && (
        <span className="text-[11px] text-muted-foreground">
          Source: <strong className="font-medium text-foreground">{provenance}</strong>
        </span>
      )}
    </div>
  );
}
