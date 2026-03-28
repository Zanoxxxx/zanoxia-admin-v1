import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card } from '@/components/ui/Card'
import { Shield, Database, Bell } from 'lucide-react'

export default async function SettingsPage() {
  const session = await getServerSession(authOptions)
  const userRole = (session?.user as { role?: string })?.role

  if (userRole !== 'super_admin') {
    redirect('/dashboard')
  }

  return (
    <div>
      <PageHeader
        title="Paramètres"
        description="Configuration du dashboard admin"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        <Card
          title="Sécurité"
          actions={<Shield className="w-4 h-4 text-gray-400" />}
        >
          <p className="text-sm text-gray-500">
            Gestion des accès et des permissions de l&apos;équipe ZanoxIA.
          </p>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full" />
              NextAuth avec sessions JWT
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full" />
              Supabase service role côté serveur uniquement
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full" />
              Notes internes non exposées aux clients
            </li>
          </ul>
        </Card>

        <Card
          title="Base de données"
          actions={<Database className="w-4 h-4 text-gray-400" />}
        >
          <p className="text-sm text-gray-500">
            Connexion Supabase PostgreSQL.
          </p>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">URL Supabase</span>
              <span className="text-xs font-mono text-gray-400">
                {process.env.SUPABASE_URL ? '••••configured' : 'Non configuré'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">Service Role</span>
              <span className="text-xs font-mono text-gray-400">
                {process.env.SUPABASE_SERVICE_ROLE_KEY ? '••••configured' : 'Non configuré'}
              </span>
            </div>
          </div>
        </Card>

        <Card
          title="Notifications"
          actions={<Bell className="w-4 h-4 text-gray-400" />}
        >
          <p className="text-sm text-gray-500">
            Alertes et notifications pour l&apos;équipe.
          </p>
          <div className="mt-3 space-y-2 text-sm text-gray-600">
            <p className="text-xs text-amber-600">Fonctionnalité à venir</p>
          </div>
        </Card>

        <Card title="Version">
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex justify-between">
              <span>Dashboard</span>
              <span className="font-mono text-xs">v0.1.0</span>
            </div>
            <div className="flex justify-between">
              <span>Next.js</span>
              <span className="font-mono text-xs">14.2.0</span>
            </div>
            <div className="flex justify-between">
              <span>Environnement</span>
              <span className="text-xs text-green-600 font-medium">
                {process.env.NODE_ENV ?? 'development'}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
