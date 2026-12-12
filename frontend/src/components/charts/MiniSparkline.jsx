import { ResponsiveContainer, AreaChart, Area } from 'recharts';

export function MiniSparkline({ values = [], color = 'hsl(var(--chart-3))' }) {
  const data = values.map((v, i) => ({ i, v }));
  return (
    <div className="h-6 w-20">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={1.6}
            fill={color}
            fillOpacity={0.12}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
