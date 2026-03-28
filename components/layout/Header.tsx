'use client'

import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { signOut } from 'next-auth/react'
import { ChevronRight, LogOut } from 'lucide-react'
import { getInitials } from '@/lib/utils'

const breadcrumbMap: Record<string, string> = {
  dashboard: 'Tableau de bord',
  restaurants: 'Restaurants',
  tickets: 'Tickets',
  faq: 'FAQ',
  team: 'Équipe',
  settings: 'Paramètres',
  new: 'Nouvel article',
  edit: 'Modifier',
}

function buildBreadcrumbs(pathname: string) {
  const segments = pathname.split('/').filter(Boolean)
  const crumbs: { label: string; href: string }[] = []

  let path = ''
  for (const segment of segments) {
    path += `/${segment}`
    const isId = segment.length > 8 && segment.includes('-')
    const label = isId ? '#' + segment.slice(0, 8) : (breadcrumbMap[segment] ?? segment)
    crumbs.push({ label, href: path })
  }
  return crumbs
}

export function Header() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const crumbs = buildBreadcrumbs(pathname)

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3.5 flex items-center justify-between">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm">
        {crumbs.map((crumb, index) => (
          <div key={crumb.href} className="flex items-center gap-1">
            {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-gray-400" />}
            <span className={index === crumbs.length - 1 ? 'font-medium text-gray-800' : 'text-gray-400'}>
              {crumb.label}
            </span>
          </div>
        ))}
      </nav>

      {/* Right section */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-gray-800">{session?.user?.name}</p>
            <p className="text-xs text-gray-400">{session?.user?.email}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-colors border border-gray-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </div>
    </header>
  )
}
