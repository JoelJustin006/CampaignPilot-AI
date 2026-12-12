import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function KpiCard({
  title,
  value,
  subtitle,
  delta,
  deltaTone = 'positive',
  sparklineData,
  sparklineColor = 'hsl(var(--chart-1))',
}) {
  const toneClasses =
    deltaTone === 'negative'
      ? 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400'
      : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400';

  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-card transition-shadow hover:shadow-lift">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12.5px] font-medium text-muted-foreground">{title}</span>
        {delta && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${toneClasses}`}
          >
            {deltaTone === 'negative' ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {delta}
          </span>
        )}
      </div>

      <div className="mt-2 font-heading text-[26px] font-bold leading-tight tracking-[-0.03em] text-foreground tabular-nums">
        {value}
      </div>

      {subtitle && (
        <div className="mt-1 text-[12px] text-muted-foreground">{subtitle}</div>
      )}

      {Array.isArray(sparklineData) && sparklineData.length > 0 && (
        <div className="mt-3 h-8 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData}>
              <defs>
                <linearGradient id={`spark-${title.replace(/\s+/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={sparklineColor} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={sparklineColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="v"
                stroke={sparklineColor}
                strokeWidth={1.75}
                fill={`url(#spark-${title.replace(/\s+/g, '')})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
