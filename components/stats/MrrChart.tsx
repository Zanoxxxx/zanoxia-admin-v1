'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { MrrDataPoint } from '@/types/admin'
import { Card } from '@/components/ui/Card'

interface TooltipProps {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-3 py-2">
        <p className="text-xs font-medium text-gray-700">{label}</p>
        <p className="text-sm font-bold text-primary">
          {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(payload[0].value)}
        </p>
      </div>
    )
  }
  return null
}

function formatYAxis(value: number) {
  if (value >= 1000) return `${(value / 1000).toFixed(0)} k€`
  return `${value} €`
}

export function MrrChart({ data }: { data: MrrDataPoint[] }) {
  return (
    <Card title="Évolution MRR" description="12 derniers mois">
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            interval={1}
          />
          <YAxis
            tickFormatter={formatYAxis}
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            width={55}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="mrr"
            stroke="#FF6B35"
            strokeWidth={2.5}
            dot={{ fill: '#FF6B35', r: 3, strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#FF6B35' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}
