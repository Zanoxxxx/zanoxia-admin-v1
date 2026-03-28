import { Store, TrendingUp, Phone, Target, ArrowUp, ArrowDown } from 'lucide-react'
import type { GlobalStats } from '@/types/admin'
import { formatEuros, formatNumber } from '@/lib/utils'

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: string
  delta?: { value: string; positive: boolean; label: string }
  color?: string
}

function StatCard({ icon, label, value, delta, color = 'text-primary' }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-lg bg-gray-50 ${color}`}>{icon}</div>
        {delta && (
          <div className={`flex items-center gap-0.5 text-xs font-medium ${delta.positive ? 'text-green-600' : 'text-red-500'}`}>
            {delta.positive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
            {delta.value}
          </div>
        )}
      </div>
      <div className="mt-3">
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500 mt-0.5">{label}</p>
        {delta && <p className="text-xs text-gray-400 mt-0.5">{delta.label}</p>}
      </div>
    </div>
  )
}

export function GlobalStatsCards({ stats }: { stats: GlobalStats }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard
        icon={<Store className="w-5 h-5" />}
        label="Restaurants actifs"
        value={formatNumber(stats.active_restaurants)}
        delta={{
          value: `+${stats.new_restaurants_this_month} ce mois`,
          positive: true,
          label: `${stats.total_restaurants} au total`,
        }}
        color="text-primary"
      />
      <StatCard
        icon={<TrendingUp className="w-5 h-5" />}
        label="MRR estimé"
        value={formatEuros(stats.mrr)}
        delta={{
          value: '+12%',
          positive: true,
          label: 'vs mois dernier',
        }}
        color="text-green-600"
      />
      <StatCard
        icon={<Phone className="w-5 h-5" />}
        label="Appels ce mois"
        value={formatNumber(stats.total_calls_this_month)}
        delta={{
          value: '+8%',
          positive: true,
          label: 'vs mois dernier',
        }}
        color="text-blue-600"
      />
      <StatCard
        icon={<Target className="w-5 h-5" />}
        label="Conversion trial → payant"
        value={`${stats.conversion_rate}%`}
        delta={{
          value: `${stats.trial_restaurants} trials actifs`,
          positive: true,
          label: `Churn : ${stats.churn_rate}%`,
        }}
        color="text-amber-600"
      />
    </div>
  )
}
