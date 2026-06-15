import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './pages/Dashboard'
import SessionPlan from './pages/SessionPlan'
import Schedule from './pages/Schedule'
import Availability from './pages/Availability'
import Staff from './pages/Staff'
import Settings from './pages/Settings'
import { AuthProvider } from './context/AuthContext'

const PAGES = {
  '/':             { title: '總覽',        weekPicker: false },
  '/sessions':     { title: '場次規劃',    weekPicker: true  },
  '/schedule':     { title: '班表排班',    weekPicker: true  },
  '/availability': { title: '可用時段填報', weekPicker: true  },
  '/staff':        { title: '人員管理',    weekPicker: false },
  '/settings':     { title: '系統設定',    weekPicker: false },
}

function AppInner() {
  const location = useLocation()
  const page = PAGES[location.pathname] || { title: '排班系統', weekPicker: false }
  const [selectedWeek, setSelectedWeek] = useState(2) // default: 第三週（可編輯）

  // Planned sessions, shared between 場次規劃 and 班表排班
  // plannedSessions: { [dayIndex]: { [venueId]: [...] } }
  // dayTiers: { [dayIndex]: tierKey }
  const [plannedSessions, setPlannedSessions] = useState({})
  const [dayTiers, setDayTiers] = useState({})

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          title={page.title}
          showWeekPicker={page.weekPicker}
          selectedWeek={selectedWeek}
          onWeekChange={setSelectedWeek}
        />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/"             element={<Dashboard />} />
            <Route path="/sessions"     element={<SessionPlan selectedWeek={selectedWeek}
              sessions={plannedSessions} setSessions={setPlannedSessions}
              dayTiers={dayTiers} setDayTiers={setDayTiers} />} />
            <Route path="/schedule"     element={<Schedule selectedWeek={selectedWeek}
              plannedSessions={plannedSessions} dayTiers={dayTiers} />} />
            <Route path="/availability" element={<Availability selectedWeek={selectedWeek} />} />
            <Route path="/staff"        element={<Staff />} />
            <Route path="/settings"     element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppInner />
      </BrowserRouter>
    </AuthProvider>
  )
}
