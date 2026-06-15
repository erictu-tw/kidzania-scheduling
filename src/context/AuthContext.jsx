import { createContext, useContext, useState } from 'react'

// ── Role definitions ──────────────────────────────────────────────────────────
export const ROLES = {
  hq:       { id: 'hq',       label: 'HQ',    color: 'bg-purple-100 text-purple-700' },
  director: { id: 'director', label: '主任',   color: 'bg-blue-100 text-blue-700' },
  deputy:   { id: 'deputy',   label: '副主任', color: 'bg-blue-100 text-blue-700' },
  manager:  { id: 'manager',  label: '館長',   color: 'bg-green-100 text-green-700' },
  zv:       { id: 'zv',       label: 'ZV',     color: 'bg-gray-100 text-gray-600' },
}

// ── Permission checks ─────────────────────────────────────────────────────────
export const CAN = {
  editAllGroups:   (role) => role === 'hq',
  editOwnGroup:    (role) => ['hq','director','deputy'].includes(role),
  viewAllGroups:   (role) => role === 'hq',
  requestSwap:     (role) => ['hq','director','deputy','manager'].includes(role),
  approveSwap:     (role) => ['hq','director','deputy'].includes(role),
  fillAvailability:(role) => true,
  viewOwnSchedule: (role) => true,
  manageStaff:     (role) => ['hq','director','deputy'].includes(role),
  systemSettings:  (role) => role === 'hq',
  overrideLock:    (role) => role === 'hq',
}

// ── Demo users ────────────────────────────────────────────────────────────────
export const DEMO_USERS = [
  { id: 'u1', name: '王大明', role: 'hq',       group: null,   venueId: null,  avatar: '王' },
  { id: 'u2', name: '林小華', role: 'director',  group: 'A',    venueId: null,  avatar: '林' },
  { id: 'u3', name: '陳美玲', role: 'deputy',    group: 'B',    venueId: null,  avatar: '陳' },
  { id: 'u4', name: '吳佳蓉', role: 'manager',   group: 'C',    venueId: 12,   avatar: '吳' },
  { id: 'u5', name: '陳小明', role: 'zv',        group: 'A',    venueId: null,  avatar: '陳' },
]

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(DEMO_USERS[0])

  return (
    <AuthContext.Provider value={{ user, setUser, DEMO_USERS, CAN }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
