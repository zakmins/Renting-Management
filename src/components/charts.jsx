// Recharts wrappers themed to the warm palette. Tooltips format DA currency.

import {
  ResponsiveContainer,
  AreaChart, Area,
  BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts'
import { formatCurrency, formatCompactCurrency } from '../lib/format'

const AXIS = '#8B8B99'
const GRID = 'rgba(139, 139, 153, 0.18)'
const PRIMARY = '#7C3AED' // violet

function MoneyTooltip({ active, payload, label, suffix }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl bg-card dark:bg-night-200 shadow-cozy-lg border border-cream-200 dark:border-night-100 px-3 py-2 text-sm">
      <p className="font-bold text-brown-900 dark:text-cream-100">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-brown-500 dark:text-brown-100">
          {p.name && <span className="capitalize">{p.name}: </span>}
          <span className="font-semibold" style={{ color: p.color || p.fill }}>
            {suffix === '%' ? `${p.value}%` : formatCurrency(p.value)}
          </span>
        </p>
      ))}
    </div>
  )
}

export function RevenueChart({ data, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={PRIMARY} stopOpacity={0.35} />
            <stop offset="100%" stopColor={PRIMARY} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={{ fill: AXIS, fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fill: AXIS, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={56}
          tickFormatter={(v) => formatCompactCurrency(v).replace(' DA', '')}
        />
        <Tooltip content={<MoneyTooltip />} cursor={{ stroke: PRIMARY, strokeWidth: 1, strokeDasharray: '4 4' }} />
        <Area
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke={PRIMARY}
          strokeWidth={2.5}
          fill="url(#revFill)"
          dot={{ r: 3, fill: PRIMARY }}
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function OccupancyChart({ data, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="28%">
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: AXIS, fontSize: 11, fontWeight: 600 }}
          axisLine={false}
          tickLine={false}
          interval={0}
          tickFormatter={(v) => (v.length > 10 ? v.slice(0, 9) + '…' : v)}
        />
        <YAxis tick={{ fill: AXIS, fontSize: 12 }} axisLine={false} tickLine={false} width={36} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
        <Tooltip content={<MoneyTooltip suffix="%" />} cursor={{ fill: 'rgba(124,58,237,0.08)' }} />
        <Bar dataKey="occupancy" name="Occupancy" radius={[8, 8, 0, 0]} maxBarSize={56}>
          {data.map((d) => (
            <Cell key={d.id} fill={d.color || PRIMARY} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

const PIE_COLORS = ['#7C3AED', '#2563EB', '#10B981', '#F59E0B', '#EC4899', '#06B6D4']

export function SourcePieChart({ data, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="source"
          cx="50%"
          cy="50%"
          innerRadius={52}
          outerRadius={84}
          paddingAngle={2}
          stroke="none"
        >
          {data.map((d, i) => (
            <Cell key={d.source} fill={PIE_COLORS[i % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<MoneyTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  )
}

export { PIE_COLORS }
