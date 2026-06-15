import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { VENUES, TIERS, GROUPS, generateSessionsForDay, OPERATING_HOURS } from '../data/mock'
import { Plus, Trash2, Lock, Clock, CopyCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useWeeks } from '../hooks/useWeeks'

const TIER_KEYS = Object.keys(TIERS)
const DAYS = ['週一', '週二', '週三', '週四', '週五', '週六', '週日']
const dayType = di => (di >= 5 ? 'weekend' : 'weekday')
const hoursLabel = di =>
  OPERATING_HOURS[dayType(di)].map(([s, e]) => `${s}–${e}`).join(' / ')

export default function SessionPlan({ selectedWeek = 2, sessions, setSessions, dayTiers, setDayTiers }) {
  const { user, CAN } = useAuth()
  const weeks = useWeeks()
  const week = weeks[selectedWeek]
  const isLocked = week.locked && !CAN.overrideLock(user.role)
  const canEdit = CAN.editOwnGroup(user.role)
  const navigate = useNavigate()
  const [filterGroup, setFilterGroup] = useState(
    user.role === 'hq' ? 'all' : (user.group || 'all')
  )
  const [selectedDay, setSelectedDay] = useState(0)

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(week.weekStart)
    d.setDate(d.getDate() + i)
    return `${d.getMonth() + 1}/${d.getDate()}`
  })

  const daySessions = sessions[selectedDay] || {}
  const dayTier = dayTiers[selectedDay] || null
  const generated = !!dayTier
  const configuredDays = Object.keys(dayTiers).length

  // Directors can only edit their own group
  const visibleGroups = CAN.editAllGroups(user.role)
    ? GROUPS
    : GROUPS.filter(g => g.id === user.group)

  const filteredVenues = (() => {
    const byGroup = filterGroup === 'all' ? VENUES : VENUES.filter(v => v.group === filterGroup)
    // Non-HQ can only see their own group
    if (!CAN.editAllGroups(user.role) && user.group) {
      return byGroup.filter(v => v.group === user.group)
    }
    return byGroup
  })()

  function applyTier(tierKey, dayIdx) {
    const dayResult = {}
    VENUES.forEach(v => {
      dayResult[v.id] = generateSessionsForDay(v.id, tierKey, dayType(dayIdx))
    })
    setSessions(prev => ({ ...prev, [dayIdx]: dayResult }))
    setDayTiers(prev => ({ ...prev, [dayIdx]: tierKey }))
  }

  function applyTierToWeek(tierKey) {
    for (let di = 0; di < 7; di++) applyTier(tierKey, di)
  }

  function removeSession(venueId, sid) {
    setSessions(prev => ({
      ...prev,
      [selectedDay]: {
        ...prev[selectedDay],
        [venueId]: (prev[selectedDay]?.[venueId] || []).filter(s => s.id !== sid)
      }
    }))
  }

  function addSession(venueId) {
    const venueSessions = daySessions[venueId] || []
    const last = venueSessions[venueSessions.length - 1]
    const venue = VENUES.find(v => v.id === venueId)
    let start = OPERATING_HOURS[dayType(selectedDay)][0][0]
    if (last) {
      const [h, m] = last.end.split(':').map(Number)
      let nm = m + 15, nh = h
      if (nm >= 60) { nh++; nm -= 60 }
      start = `${String(nh).padStart(2,'0')}:${String(nm).padStart(2,'0')}`
    }
    const [sh, sm] = start.split(':').map(Number)
    let em = sm + venue.duration, eh = sh
    if (em >= 60) { eh += Math.floor(em/60); em = em % 60 }
    const end = `${String(eh).padStart(2,'0')}:${String(em).padStart(2,'0')}`
    const newS = { id: `${venueId}-add-${Date.now()}`, venueId, start, end, staff: venue.staff, assigned: [] }
    setSessions(prev => ({
      ...prev,
      [selectedDay]: {
        ...prev[selectedDay],
        [venueId]: [...(prev[selectedDay]?.[venueId] || []), newS]
      }
    }))
  }

  const totalSessions = Object.values(daySessions).reduce((a, v) => a + v.length, 0)
  const totalStaff = Object.values(daySessions).reduce((a, v) =>
    a + v.reduce((b, s) => b + s.staff, 0), 0)

  return (
    <div className="p-6 space-y-4">

      {/* Lock banner */}
      {isLocked && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700">
          <Lock size={15} />
          <span><strong>{week.label}（{week.dateRange}）</strong> 已鎖定，場次不可更改。</span>
          {CAN.overrideLock(user.role) && (
            <button className="ml-auto text-xs bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-lg font-medium">
              HQ 強制解鎖
            </button>
          )}
        </div>
      )}

      {/* Permission notice for non-HQ */}
      {!CAN.editAllGroups(user.role) && (
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2 text-xs text-kz-blue">
          <span>僅顯示 <strong>Group {user.group}</strong> 的館別</span>
        </div>
      )}

      {/* Control bar */}
      <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap items-end gap-4 ${isLocked ? 'opacity-60 pointer-events-none' : ''}`}>
        <div>
          <label className="block text-xs text-gray-500 mb-1">週次</label>
          <div className="text-sm font-medium text-gray-700 px-3 py-1.5 bg-gray-50 rounded-lg">
            {week.label}（{week.dateRange}）
          </div>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">篩選群組</label>
          <select value={filterGroup} onChange={e => setFilterGroup(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none"
            disabled={!CAN.editAllGroups(user.role)}>
            {CAN.editAllGroups(user.role) && <option value="all">全部群組</option>}
            {visibleGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>
        <div className="ml-auto text-xs text-gray-400">
          已設定 <strong className="text-gray-600">{configuredDays}/7</strong> 天
        </div>
      </div>

      {/* Day tabs + operating hours */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-1">
            {DAYS.map((d, di) => (
              <button key={d} onClick={() => setSelectedDay(di)}
                className={`relative flex flex-col items-center px-2.5 py-1.5 rounded-lg text-xs transition-all min-w-[48px]
                  ${selectedDay === di
                    ? (di >= 5 ? 'bg-kz-orange text-white' : 'bg-kz-blue text-white')
                    : 'text-gray-500 hover:bg-gray-100'}`}>
                <span className="font-medium">{d}</span>
                <span className={selectedDay === di ? 'text-white/70' : 'text-gray-400'}>{weekDates[di]}</span>
                <span className={`mt-0.5 px-1 rounded text-[10px] font-bold leading-4
                  ${dayTiers[di]
                    ? (selectedDay === di ? 'bg-white/25 text-white' : TIERS[dayTiers[di]].color)
                    : (selectedDay === di ? 'text-white/50' : 'text-gray-300')}`}>
                  {dayTiers[di] ? TIERS[dayTiers[di]].label : '未設定'}
                </span>
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-xs text-gray-500">
            <Clock size={13} />
            <span>{dayType(selectedDay) === 'weekend' ? '假日' : '平日'}營業時間：</span>
            <span className="font-medium text-gray-700">{hoursLabel(selectedDay)}</span>
          </div>
        </div>

        {/* Per-day template picker */}
        <div className={`flex flex-wrap items-center gap-2 pt-3 border-t border-gray-100 ${isLocked ? 'opacity-60 pointer-events-none' : ''}`}>
          <span className="text-xs text-gray-500">{DAYS[selectedDay]}（{weekDates[selectedDay]}）套用模板：</span>
          {TIER_KEYS.map(k => (
            <button key={k} onClick={() => applyTier(k, selectedDay)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                ${dayTier === k
                  ? 'border-kz-blue bg-kz-blue text-white'
                  : 'border-gray-200 text-gray-600 hover:border-kz-blue/40'}`}>
              {TIERS[k].label}
              <span className="ml-1 opacity-70">{TIERS[k].desc} · {TIERS[k].sessions} 場</span>
            </button>
          ))}
          {dayTier && (
            <button onClick={() => applyTierToWeek(dayTier)}
              className="ml-auto flex items-center gap-1.5 text-xs text-kz-blue border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50">
              <CopyCheck size={13} /> 將 {TIERS[dayTier].label} 套用到整週
            </button>
          )}
        </div>
      </div>

      {/* Summary bar */}
      {generated && (
        <div className="flex gap-4 text-sm">
          <div className="bg-blue-50 text-kz-blue px-4 py-2 rounded-lg font-medium">
            {DAYS[selectedDay]}（{TIERS[dayTier].label}）共 {totalSessions} 場次
          </div>
          <div className="bg-green-50 text-kz-green px-4 py-2 rounded-lg font-medium">
            需 {totalStaff} 人次
          </div>
          <div className="bg-orange-50 text-kz-orange px-4 py-2 rounded-lg font-medium">
            {filteredVenues.length} 個館別（顯示中）
          </div>
        </div>
      )}

      {/* Venue cards */}
      <div className="space-y-3">
        {filteredVenues.map(venue => {
          const vSessions = daySessions[venue.id] || []
          return (
            <div key={venue.id} className="bg-white rounded-xl shadow-sm border border-gray-100">
              {/* Venue header */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
                <span className="bg-kz-blue text-white text-xs font-bold px-2 py-0.5 rounded">{venue.code}</span>
                <span className="font-medium text-gray-700">{venue.name}</span>
                <span className="text-xs text-gray-400">每場 {venue.duration} 分鐘 · 需 {venue.staff} 人</span>
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">Group {venue.group}</span>
                <div className="ml-auto flex items-center gap-2">
                  {generated && (
                    <span className="text-xs text-gray-400">{vSessions.length} 場</span>
                  )}
                  <button onClick={() => addSession(venue.id)}
                    className="text-xs text-kz-blue hover:bg-blue-50 px-2 py-1 rounded flex items-center gap-1">
                    <Plus size={12} /> 加場
                  </button>
                </div>
              </div>

              {/* Sessions */}
              {vSessions.length > 0 && (
                <div className="px-4 py-3 flex flex-wrap gap-2">
                  {vSessions.map(s => (
                    <div key={s.id}
                      className="group flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg px-3 py-1.5 text-xs">
                      <span className="font-medium text-kz-blue">{s.start}</span>
                      <span className="text-gray-400">→</span>
                      <span className="text-kz-blue">{s.end}</span>
                      <span className="text-gray-400">·</span>
                      <span className="text-gray-600">{s.staff} 人</span>
                      <button onClick={() => removeSession(venue.id, s.id)}
                        className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 ml-1">
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {!generated && vSessions.length === 0 && (
                <div className="px-4 py-4 text-xs text-gray-400 text-center">
                  {DAYS[selectedDay]} 尚未設定模板，請在上方選擇要套用的場次模板
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Action bar */}
      {configuredDays > 0 && (
        <div className="sticky bottom-4 flex items-center justify-end gap-3">
          {configuredDays < 7 && (
            <span className="text-xs text-gray-500 bg-white/90 px-3 py-1.5 rounded-lg shadow border border-gray-100">
              還有 {7 - configuredDays} 天未設定模板
            </span>
          )}
          <button onClick={() => navigate('/schedule')}
            className="bg-kz-green text-white px-6 py-2.5 rounded-xl text-sm font-medium shadow-lg hover:bg-green-700 transition-colors">
            確認場次表，前往排班 →
          </button>
        </div>
      )}
    </div>
  )
}
