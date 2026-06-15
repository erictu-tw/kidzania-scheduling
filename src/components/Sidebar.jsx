import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, CalendarDays, Users, ClipboardList,
  Clock, Settings, ChevronRight
} from 'lucide-react'

const NAV = [
  { to: '/',            icon: LayoutDashboard, label: '總覽' },
  { to: '/sessions',    icon: CalendarDays,    label: '場次規劃' },
  { to: '/schedule',    icon: ClipboardList,   label: '班表排班' },
  { to: '/availability',icon: Clock,           label: '可用時段' },
  { to: '/staff',       icon: Users,           label: '人員管理' },
  { to: '/settings',    icon: Settings,        label: '系統設定' },
]

export default function Sidebar() {
  return (
    <aside className="w-56 min-h-screen bg-kz-blue flex flex-col shadow-lg">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-blue-700">
        <div className="text-kz-yellow font-bold text-lg leading-tight">KidZania</div>
        <div className="text-blue-200 text-xs mt-0.5">排班管理系統</div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to} to={to} end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-5 py-2.5 text-sm transition-colors
               ${isActive
                 ? 'bg-white/15 text-white font-medium border-r-4 border-kz-yellow'
                 : 'text-blue-200 hover:bg-white/10 hover:text-white'}`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-blue-700 text-blue-300 text-xs">
        Taipei · 2026
      </div>
    </aside>
  )
}
