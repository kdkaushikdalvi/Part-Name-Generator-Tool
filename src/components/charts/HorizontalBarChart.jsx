import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

/**
 * Single-series horizontal bar chart (magnitude by category).
 * data: [{ label, value, color? }] – color only when bars encode state (e.g. status).
 */
export function HorizontalBarChart({ data, height, color = 'var(--series-1)', valueLabel = 'Parts', onBarClick }) {
  const h = height ?? Math.max(120, data.length * 34 + 16)
  return (
    <ResponsiveContainer width="100%" height={h}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 36, bottom: 4, left: 4 }} barCategoryGap={8}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="label" width={130} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
        <Tooltip
          cursor={{ fill: 'var(--muted)' }}
          contentStyle={{ fontSize: 12, borderRadius: 6, borderColor: 'var(--border)', background: 'var(--popover)', color: 'var(--popover-foreground)' }}
          formatter={(v) => [v, valueLabel]}
        />
        <Bar dataKey="value" isAnimationActive={false} radius={[0, 4, 4, 0]} maxBarSize={20} onClick={onBarClick ? (d) => onBarClick(d.payload ?? d) : undefined} cursor={onBarClick ? 'pointer' : undefined}>
          {data.map((d) => <Cell key={d.label} fill={d.color || color} />)}
          <LabelList dataKey="value" position="right" style={{ fontSize: 12, fill: 'var(--foreground)', fontWeight: 500 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
