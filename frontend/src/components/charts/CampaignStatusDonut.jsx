import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

export function CampaignStatusDonut({ data, total = 18 }) {
  return (
    <div className="relative mx-auto h-44 w-44">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="name"
            innerRadius={54}
            outerRadius={74}
            paddingAngle={3}
            strokeWidth={0}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--popover))',
              borderColor: 'hsl(var(--border))',
              borderRadius: '10px',
              fontSize: '12px',
              color: 'hsl(var(--popover-foreground))',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-[24px] font-bold leading-none text-foreground tabular-nums">
          {total}
        </span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          CAMPAIGNS
        </span>
      </div>
    </div>
  );
}
