'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { signOut } from 'next-auth/react'
import {
  LayoutDashboard,
  Store,
  Ticket,
  HelpCircle,
  Users,
  Settings,
  LogOut,
  Phone,
} from 'lucide-react'
import { getInitials } from '@/lib/utils'

const navItems = [
  { icon: LayoutDashboard, label: 'Tableau de bord', href: '/dashboard', roles: ['super_admin', 'support', 'commercial'] },
  { icon: Store, label: 'Restaurants', href: '/restaurants', roles: ['super_admin', 'support', 'commercial'] },
  { icon: Ticket, label: 'Tickets', href: '/tickets', roles: ['super_admin', 'support'] },
  { icon: HelpCircle, label: 'FAQ', href: '/faq', roles: ['super_admin', 'support'] },
  { icon: Users, label: 'Équipe', href: '/team', roles: ['super_admin'] },
  { icon: Settings, label: 'Paramètres', href: '/settings', roles: ['super_admin'] },
]

const roleLabels: Record<string, string> = {
  super_admin: 'Super Admin',
  support: 'Support',
  commercial: 'Commercial',
}

const roleBadgeColors: Record<string, string> = {
  super_admin: 'bg-primary/10 text-primary',
  support: 'bg-blue-100 text-blue-700',
  commercial: 'bg-green-100 text-green-700',
}

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const userRole = (session?.user as { role?: string })?.role ?? ''

  const filteredItems = navItems.filter((item) =>
    item.roles.includes(userRole)
  )

  return (
    <aside className="w-56 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
            <Phone className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-base">ZanoxIA</span>
        </Link>
        <p className="text-xs text-gray-400 mt-1 ml-10">Admin</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {filteredItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User info */}
      <div className="px-3 py-4 border-t border-gray-100">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-semibold">
              {session?.user?.name ? getInitials(session.user.name) : 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-800 truncate">
              {session?.user?.name ?? 'Utilisateur'}
            </p>
            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${roleBadgeColors[userRole] ?? 'bg-gray-100 text-gray-600'}`}>
              {roleLabels[userRole] ?? userRole}
            </span>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center gap-2 w-full px-3 py-2 mt-1 text-xs text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Déconnexion
        </button>
      </div>
    </aside>
  )
}
