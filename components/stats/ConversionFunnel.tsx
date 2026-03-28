import { Card } from '@/components/ui/Card'
import type { GlobalStats } from '@/types/admin'

interface FunnelStep {
  label: string
  value: number
  color: string
}

export function ConversionFunnel({ stats }: { stats: GlobalStats }) {
  const steps: FunnelStep[] = [
    { label: 'Inscrits ce mois', value: stats.new_restaurants_this_month, color: 'bg-blue-500' },
    { label: 'Trial actif', value: stats.trial_restaurants, color: 'bg-amber-500' },
    {
      label: 'Converti (payant)',
      value: Math.round(stats.trial_restaurants * (stats.conversion_rate / 100)),
      color: 'bg-green-500',
    },
    {
      label: 'Churné',
      value: Math.round(stats.active_restaurants * (stats.churn_rate / 100)),
      color: 'bg-red-400',
    },
  ]

  const maxValue = Math.max(...steps.map((s) => s.value), 1)

  return (
    <Card title="Entonnoir de conversion" description="Ce mois">
      <div className="space-y-3">
        {steps.map((step, index) => {
          const width = Math.max((step.value / maxValue) * 100, 8)
          const rate = index > 0 && steps[index - 1].value > 0
            ? Math.round((step.value / steps[index - 1].value) * 100)
            : null

          return (
            <div key={step.label}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-600">{step.label}</span>
                <div className="flex items-center gap-2">
                  {rate !== null && (
                    <span className="text-xs text-gray-400">{rate}%</span>
                  )}
                  <span className="text-sm font-semibold text-gray-900">{step.value}</span>
                </div>
              </div>
              <div className="h-6 bg-gray-100 rounded-md overflow-hidden">
                <div
                  className={`h-full ${step.color} rounded-md transition-all duration-500 flex items-center justify-end pr-2`}
                  style={{ width: `${width}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Taux conversion global</span>
          <span className="font-semibold text-green-600">{stats.conversion_rate}%</span>
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
          <span>Taux de churn</span>
          <span className="font-semibold text-red-500">{stats.churn_rate}%</span>
        </div>
      </div>
    </Card>
  )
}
