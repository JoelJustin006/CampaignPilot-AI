export function FilterPills({ options, value, onChange }) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-card p-1">
      {options.map((opt) => {
        const key = typeof opt === 'string' ? opt : opt.value;
        const label = typeof opt === 'string' ? opt : opt.label;
        const count = typeof opt === 'object' ? opt.count : undefined;
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[12.5px] font-medium transition-colors ${
              active
                ? 'bg-secondary text-secondary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            <span>{label}</span>
            {count !== undefined && (
              <span className="tabular-nums text-[11px] opacity-80">{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
