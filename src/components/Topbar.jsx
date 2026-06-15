import { Bell, ChevronDown, Lock, Unlock, ChevronLeft, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import { zhTW } from 'date-fns/locale'
import { useState } from 'react'
import { useAuth, ROLES, DEMO_USERS } from '../context/AuthContext'
import { useWeeks } from '../hooks/useWeeks'

export default function Topbar({ title, showWeekPicker, selectedWeek, onWeekChange }) {
  const today = format(new Date(), 'yyyy/MM/dd (EEEEE)', { locale: zhTW })
  const { user, setUser, CAN } = useAuth()
  const weeks = useWeeks()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const role = ROLES[user.role]

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      {/* Main bar */}
      <div className="h-14 flex items-center px-6 gap-4">
        <h1 className="font-semibold text-gray-700 text-base flex-1">{title}</h1>
        <span className="text-gray-400 text-xs hidden md:block">{today}</span>

        {/* Notification */}
        <button className="relative p-2 hover:bg-gray-100 rounded-lg">
          <Bell size={16} className="text-gray-500" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>

        {/* User + role switcher */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(v => !v)}
            className="flex items-center gap-2 text-sm text-gray-600 hover:bg-gray-100 px-3 py-1.5 rounded-lg">
            <div className="w-7 h-7 rounded-full bg-kz-blue text-white flex items-center justify-center text-xs font-bold">
              {user.avatar}
            </div>
            <span className="hidden md:block">{user.name}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${role.color}`}>
              {role.label}
            </span>
            <ChevronDown size={13} className="text-gray-400" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-10 w-56 bg-white shadow-xl rounded-xl border border-gray-100 z-50 overflow-hidden">
              <div className="px-3 py-2 text-xs text-gray-400 border-b border-gray-100">切換示範身份</div>
              {DEMO_USERS.map(u => (
                <button key={u.id}
                  onClick={() => { setUser(u); setShowUserMenu(false) }}
                  className={`w-full text-left flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-sm
                    ${user.id === u.id ? 'bg-blue-50' : ''}`}>
                  <div className="w-7 h-7 rounded-full bg-kz-blue text-white flex items-center justify-center text-xs font-bold">{u.avatar}</div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-700">{u.name}</div>
                    <div className="text-xs text-gray-400">{ROLES[u.role].label}{u.group ? ` · Group ${u.group}` : ''}</div>
                  </div>
                  {user.id === u.id && <div className="w-1.5 h-1.5 rounded-full bg-kz-blue" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Week picker bar */}
      {showWeekPicker && (
        <div className="flex items-center gap-2 px-6 pb-2 overflow-x-auto">
          {weeks.map(w => {
            const active = selectedWeek === w.offset
            const canEdit = !w.locked || CAN.overrideLock(user.role)
            return (
              <button key={w.offset}
                onClick={() => onWeekChange(w.offset)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all border
                  ${active
                    ? 'bg-kz-blue text-white border-kz-blue shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-kz-blue/40'}`}>
                {w.locked
                  ? <Lock size={11} className={active ? 'text-white/70' : 'text-gray-400'} />
                  : <Unlock size={11} className={active ? 'text-white/70' : 'text-green-500'} />}
                <span className="font-medium">{w.label}</span>
                <span className={active ? 'text-white/70' : 'text-gray-400'}>{w.dateRange}</span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium
                  ${active
                    ? 'bg-white/20 text-white'
                    : w.locked ? 'bg-gray-100 text-gray-500' : 'bg-green-50 text-green-600'}`}>
                  {w.lockLabel}
                </span>
                {w.locked && !CAN.overrideLock(user.role) && active && (
                  <span className="text-[10px] text-white/60">唯讀</span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </header>
  )
}
