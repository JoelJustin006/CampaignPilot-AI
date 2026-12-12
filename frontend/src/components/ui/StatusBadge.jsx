const STATUS_STYLES = {
  Active: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  Connected: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  Healthy: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  Learning: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  Inconclusive: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  'Insufficient sample': {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  Watch: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  'Action required': {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
  Completed: {
    pill: 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
    dot: 'bg-sky-500',
  },
  Reviewed: {
    pill: 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
    dot: 'bg-sky-500',
  },
  Running: {
    pill: 'bg-secondary text-secondary-foreground border-primary/20',
    dot: 'bg-primary',
  },
  New: {
    pill: 'bg-secondary text-secondary-foreground border-primary/20',
    dot: 'bg-primary',
  },
  'Secondary metric violation': {
    pill: 'bg-red-50 text-red-700 border-red-200/80 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
    dot: 'bg-red-500',
  },
  'Invalid comparison': {
    pill: 'bg-red-50 text-red-700 border-red-200/80 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
    dot: 'bg-red-500',
  },
  Violated: {
    pill: 'bg-red-50 text-red-700 border-red-200/80 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
    dot: 'bg-red-500',
  },
  Paused: {
    pill: 'bg-muted text-muted-foreground border-border',
    dot: 'bg-muted-foreground/60',
  },
  Draft: {
    pill: 'bg-muted text-muted-foreground border-border',
    dot: 'bg-muted-foreground/60',
  },
  Dismissed: {
    pill: 'bg-muted text-muted-foreground border-border',
    dot: 'bg-muted-foreground/60',
  },
  'Not connected': {
    pill: 'bg-muted text-muted-foreground border-border',
    dot: 'bg-muted-foreground/60',
  },
};

export function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Draft;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium whitespace-nowrap ${style.pill} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
