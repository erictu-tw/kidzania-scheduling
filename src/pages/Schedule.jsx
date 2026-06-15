import { useState, useEffect, useMemo } from 'react'
import { VENUES, EMPLOYEES, GROUPS, TIERS, generateSessionsForDay } from '../data/mock'
import { AlertTriangle, CheckCircle, RefreshCw, Download, Lock, Grid3x3, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useWeeks } from '../hooks/useWeeks'

const DAYS = ['週一', '週二', '週三', '週四', '週五', '週六', '週日']
const dayType = di => (di >= 5 ? 'weekend' : 'weekday')
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m }

// Timeline display window: 09:00–21:00
const DISPLAY_START = 9 * 60
const DISPLAY_END = 21 * 60
const DISPLAY_RANGE = DISPLAY_END - DISPLAY_START
const HOUR_TICKS = Array.from({ length: 13 }, (_, i) => 9 + i) // 9..21

const STATUS = {
  full:    { label: '已配對', color: 'bg-green-100 text-green-700 border-green-200' },
  partial: { label: '部分',   color: 'bg-orange-100 text-orange-700 border-orange-200' },
  empty:   { label: '缺人',   color: 'bg-red-100 text-red-700 border-red-200' },
}

function getStatus(s) {
  if (s.assigned.length >= s.staff) return 'full'
  if (s.assigned.length > 0) return 'partial'
  return 'empty'
}

// Fall back to a default tier ('D') if a day hasn't been configured in 場次規劃
function getDaySessionsByVenue(di, plannedSessions) {
  const planned = plannedSessions[di]
  if (planned && Object.keys(planned).length > 0) return planned
  const fallback = {}
  VENUES.forEach(v => {
    fallback[v.id] = generateSessionsForDay(v.id, 'D', dayType(di))
  })
  return fallback
}

// Auto-assign employees to sessions for one day. matchSeed rotates the
// candidate order so "重新配對" produces a different result.
function buildScheduleForDay(sessionsByVenue, matchSeed = 0) {
  const sched = {}
  Object.values(sessionsByVenue).forEach(vSessions => {
    vSessions.forEach(s => { sched[s.id] = { ...s, assigned: [] } })
  })

  const empLoad = {}
  const n = EMPLOYEES.length
  Object.values(sched).forEach(s => {
    const picked = []
    for (let i = 0; i < n && picked.length < s.staff; i++) {
      const e = EMPLOYEES[(i + matchSeed) % n]
      if (e.certVenues.includes(s.venueId) && (empLoad[e.id] || 0) < 2) {
        picked.push(e)
      }
    }
    s.assigned = picked.map(e => e.id)
    picked.forEach(e => { empLoad[e.id] = (empLoad[e.id] || 0) + 1 })
  })

  return sched
}

// ── Personal schedule (per-person, full week) ───────────────────────────────
function PersonalSchedule({ employee, weekSchedules, restDay, weekDates }) {
  const getEmp = id => EMPLOYEES.find(e => e.id === id)

  if (!employee) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center text-sm text-gray-400">
        此帳號尚無對應的人員排班資料
      </div>
    )
  }

  let weekSessionCount = 0
  let weekMin = 0
  const perDay = DAYS.map((d, di) => {
    if (di === restDay) return []
    const mySessions = Object.values(weekSchedules[di])
      .filter(s => s.assigned.includes(employee.id))
      .sort((a, b) => a.start.localeCompare(b.start))
    weekSessionCount += mySessions.length
    mySessions.forEach(s => { weekMin += toMin(s.end) - toMin(s.start) })
    return mySessions
  })

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-5 py-3 flex items-center justify-between">
        <div className="text-sm text-gray-500">
          以 <strong className="text-gray-700">{employee.name}</strong>（{employee.no} · Group {employee.group}）身份檢視
        </div>
        <div className="text-sm text-kz-blue font-medium">
          本週共 {weekSessionCount} 場 · {(weekMin / 60).toFixed(1)} 小時
        </div>
      </div>

      {DAYS.map((d, di) => {
        const isRest = restDay === di
        const mySessions = perDay[di]
        const dayMin = mySessions.reduce((acc, s) => acc + (toMin(s.end) - toMin(s.start)), 0)
        return (
          <div key={d} className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 px-5 py-2.5 border-b border-gray-100">
              <span className={`text-sm font-semibold ${di >= 5 ? 'text-kz-orange' : 'text-gray-700'}`}>{d}</span>
              <span className="text-xs text-gray-400">{weekDates[di]}</span>
              {isRest ? (
                <span className="ml-auto text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">🌴 排休</span>
              ) : (
                <span className="ml-auto text-xs text-gray-400">
                  {mySessions.length} 場 · {(dayMin / 60).toFixed(1)} 小時
                </span>
              )}
            </div>

            {!isRest && (
              mySessions.length === 0 ? (
                <div className="px-5 py-4 text-center text-xs text-gray-400">無排班</div>
              ) : (
                <div className="px-5 py-3 space-y-1.5">
                  {mySessions.map((s, i) => {
                    const venue = VENUES.find(v => v.id === s.venueId)
                    const prev = mySessions[i - 1]
                    let gapNote = null
                    if (prev) {
                      const gap = toMin(s.start) - toMin(prev.end)
                      const switchedVenue = prev.venueId !== s.venueId
                      gapNote = `休息 ${gap} 分鐘${switchedVenue ? '（換館）' : ''}`
                    }
                    return (
                      <div key={s.id}>
                        {gapNote && (
                          <div className="text-center text-[11px] text-gray-400 py-0.5">— {gapNote} —</div>
                        )}
                        <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-lg text-sm">
                          <div className="font-semibold text-kz-blue w-24 shrink-0">{s.start}–{s.end}</div>
                          <div className="flex-1">
                            <span className="font-medium text-gray-700">{venue?.name}</span>
                            <span className="text-gray-400 text-xs ml-2">{venue?.code} · Group {venue?.group}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {s.assigned.map(id => {
                              const e = getEmp(id)
                              return e ? (
                                <span key={id}
                                  className={`text-[11px] px-1.5 py-0.5 rounded ${id === employee.id ? 'bg-kz-blue text-white' : 'bg-white text-gray-500 border border-gray-200'}`}>
                                  {e.name}
                                </span>
                              ) : null
                            })}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function Schedule({ selectedWeek = 2, plannedSessions = {}, dayTiers = {} }) {
  const { user, CAN } = useAuth()
  const weeks = useWeeks()
  const week = weeks[selectedWeek]
  const isLocked = week.locked && !CAN.overrideLock(user.role)

  const defaultGroup = CAN.editAllGroups(user.role) ? 'all' : (user.group || 'all')
  const [filterGroup, setFilterGroup] = useState(defaultGroup)
  const [activeSession, setActiveSession] = useState(null)
  const [selectedDay, setSelectedDay] = useState(0)
  const [matchSeed, setMatchSeed] = useState(0)

  const isManager = CAN.editOwnGroup(user.role) || user.role === 'manager'
  const myEmployee = EMPLOYEES.find(e => e.name === user.name)
  const [viewMode, setViewMode] = useState(() => isManager ? 'venue' : 'personal')

  useEffect(() => {
    setFilterGroup(CAN.editAllGroups(user.role) ? 'all' : (user.group || 'all'))
    setViewMode(isManager ? 'venue' : 'personal')
    setSelectedDay(0)
  }, [user.id, user.role])

  // Each employee gets one rest day per week, based on their id
  const restDay = myEmployee ? myEmployee.id % 7 : null

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(week.weekStart)
    d.setDate(d.getDate() + i)
    return `${d.getMonth() + 1}/${d.getDate()}`
  })

  // Build the matched schedule for all 7 days (planned sessions or 'D'-tier fallback)
  const weekSchedules = useMemo(() => {
    const out = {}
    for (let di = 0; di < 7; di++) {
      out[di] = buildScheduleForDay(getDaySessionsByVenue(di, plannedSessions), matchSeed)
    }
    return out
  }, [plannedSessions, matchSeed])

  const schedule = weekSchedules[selectedDay]
  const dayTierLabel = dayTiers[selectedDay] ? TIERS[dayTiers[selectedDay]].label : 'D級（預設）'

  const filteredVenues = (() => {
    const base = filterGroup === 'all' ? VENUES : VENUES.filter(v => v.group === filterGroup)
    if (!CAN.editAllGroups(user.role) && user.group) return base.filter(v => v.group === user.group)
    return base
  })()

  const allSessions = Object.values(schedule)
  const fullCount    = allSessions.filter(s => getStatus(s) === 'full').length
  const partialCount = allSessions.filter(s => getStatus(s) === 'partial').length
  const emptyCount   = allSessions.filter(s => getStatus(s) === 'empty').length

  // Group sessions by venue
  const venueSessionMap = {}
  VENUES.forEach(v => { venueSessionMap[v.id] = [] })
  Object.values(schedule).forEach(s => {
    if (venueSessionMap[s.venueId]) venueSessionMap[s.venueId].push(s)
  })

  const getEmp = id => EMPLOYEES.find(e => e.id === id)

  return (
    <div className="p-6 space-y-4">

      {/* Lock banner */}
      {isLocked && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700">
          <Lock size={15} />
          <span><strong>{week.label}（{week.dateRange}）</strong> 已鎖定，班表為唯讀模式。</span>
          {CAN.overrideLock(user.role) && (
            <button className="ml-auto text-xs bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-lg font-medium">
              HQ 強制解鎖
            </button>
          )}
        </div>
      )}

      {/* Mode tabs + day tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap items-center gap-4">
        <div className="flex bg-gray-100 rounded-lg p-0.5 text-sm">
          <button onClick={() => setViewMode('venue')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md transition-all ${viewMode === 'venue' ? 'bg-white shadow text-kz-blue font-medium' : 'text-gray-500'}`}>
            <Grid3x3 size={14} /> 場館班表
          </button>
          <button onClick={() => setViewMode('personal')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md transition-all ${viewMode === 'personal' ? 'bg-white shadow text-kz-blue font-medium' : 'text-gray-500'}`}>
            <User size={14} /> 我的班表
          </button>
        </div>

        {/* Day tabs only matter in the venue grid view; personal view shows the whole week */}
        {viewMode === 'venue' && (
          <div className="flex gap-1 ml-auto">
            {DAYS.map((d, di) => (
              <button key={d} onClick={() => setSelectedDay(di)}
                className={`flex flex-col items-center px-2.5 py-1.5 rounded-lg text-xs transition-all min-w-[44px]
                  ${selectedDay === di
                    ? (di >= 5 ? 'bg-kz-orange text-white' : 'bg-kz-blue text-white')
                    : 'text-gray-500 hover:bg-gray-100'}`}>
                <span className="font-medium">{d}</span>
                <span className={selectedDay === di ? 'text-white/70' : 'text-gray-400'}>{weekDates[di]}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {viewMode === 'venue' ? (
        <>
          {/* Top bar */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap items-center gap-3">
            <select value={filterGroup} onChange={e => setFilterGroup(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none"
              disabled={!CAN.editAllGroups(user.role)}>
              {CAN.editAllGroups(user.role) && <option value="all">全部群組</option>}
              {GROUPS.filter(g => CAN.editAllGroups(user.role) || g.id === user.group)
                .map(g => <option key={g.id} value={g.id}>{g.name} ({g.manager})</option>)}
            </select>

            <span className="text-xs bg-purple-50 text-purple-600 px-3 py-1 rounded-full border border-purple-100 whitespace-nowrap">
              {DAYS[selectedDay]}（{weekDates[selectedDay]}）套用 {dayTierLabel}
            </span>

            <div className="flex gap-2 ml-auto text-xs flex-wrap justify-end">
              {[['full', fullCount], ['partial', partialCount], ['empty', emptyCount]].map(([k, n]) => (
                <span key={k} className={`px-3 py-1 rounded-full border whitespace-nowrap ${STATUS[k].color}`}>
                  {STATUS[k].label} {n}
                </span>
              ))}
            </div>
            <button onClick={() => { setMatchSeed(s => s + 1); setActiveSession(null) }}
              className="flex items-center gap-1.5 text-xs border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 whitespace-nowrap">
              <RefreshCw size={13} /> 重新配對
            </button>
            <button className="flex items-center gap-1.5 text-xs bg-kz-blue text-white px-3 py-1.5 rounded-lg hover:bg-blue-700">
              <Download size={13} /> 匯出班表
            </button>
          </div>

          {/* Timeline grid view */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
            <div className="min-w-[960px]">
              {/* Header */}
              <div className="flex bg-gray-50 border-b border-gray-200">
                <div className="sticky left-0 z-10 bg-gray-50 border-r border-gray-200 px-3 py-2 text-xs text-gray-500 w-36 shrink-0">
                  館別
                </div>
                <div className="flex-1 relative h-8">
                  {HOUR_TICKS.map(h => (
                    <div key={h}
                      className="absolute top-0 h-full border-l border-gray-200 text-[10px] text-gray-400 pl-1 pt-1.5"
                      style={{ left: `${((h * 60 - DISPLAY_START) / DISPLAY_RANGE) * 100}%` }}>
                      {String(h).padStart(2, '0')}:00
                    </div>
                  ))}
                </div>
              </div>

              {/* Rows */}
              {filteredVenues.map((venue, vi) => {
                const vSessions = venueSessionMap[venue.id] || []
                const rowBg = vi % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                return (
                  <div key={venue.id} className={`flex border-b border-gray-100 ${rowBg}`}>
                    <div className={`sticky left-0 z-10 border-r border-gray-200 px-3 py-2 w-36 shrink-0 ${rowBg}`}>
                      <div className="font-medium text-gray-700 text-xs">{venue.name}</div>
                      <div className="text-gray-400 text-xs">{venue.code} · G{venue.group}</div>
                    </div>
                    <div className="flex-1 relative h-14">
                      {/* Hour grid lines */}
                      {HOUR_TICKS.map(h => (
                        <div key={h} className="absolute top-0 bottom-0 border-l border-gray-100"
                          style={{ left: `${((h * 60 - DISPLAY_START) / DISPLAY_RANGE) * 100}%` }} />
                      ))}
                      {/* Session blocks */}
                      {vSessions.map(s => {
                        const status = getStatus(s)
                        const left = ((toMin(s.start) - DISPLAY_START) / DISPLAY_RANGE) * 100
                        const width = ((toMin(s.end) - toMin(s.start)) / DISPLAY_RANGE) * 100
                        return (
                          <button key={s.id}
                            onClick={() => setActiveSession(s)}
                            title={`${s.start}–${s.end} · 需 ${s.staff} 人 · 已配 ${s.assigned.length} 人`}
                            style={{ left: `${left}%`, width: `${width}%` }}
                            className={`absolute top-1 bottom-1 rounded border px-1 text-[10px] leading-tight overflow-hidden text-left transition-all hover:opacity-90 hover:z-10 ${STATUS[status].color}`}>
                            <div className="font-semibold whitespace-nowrap">{s.start}</div>
                            {width > 4.5 && (
                              <div className="flex gap-0.5 flex-wrap mt-0.5">
                                {s.assigned.map(id => {
                                  const e = getEmp(id)
                                  return e ? (
                                    <span key={id} className="bg-white/60 rounded px-0.5 whitespace-nowrap">{e.name.slice(0, 2)}</span>
                                  ) : null
                                })}
                                {s.assigned.length < s.staff && (
                                  <span className="text-red-500 whitespace-nowrap">缺{s.staff - s.assigned.length}</span>
                                )}
                              </div>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      ) : (
        <PersonalSchedule
          employee={myEmployee}
          weekSchedules={weekSchedules}
          restDay={restDay}
          weekDates={weekDates}
        />
      )}

      {/* Session detail panel */}
      {activeSession && (
        <div className="fixed right-0 top-0 h-full w-80 bg-white shadow-2xl border-l border-gray-200 z-50 flex flex-col">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <div className="font-semibold text-gray-700">
                {VENUES.find(v => v.id === activeSession.venueId)?.name}
              </div>
              <div className="text-xs text-gray-400">{activeSession.start} – {activeSession.end}</div>
            </div>
            <button onClick={() => setActiveSession(null)} className="text-gray-400 hover:text-gray-600 text-lg">×</button>
          </div>

          <div className="p-4 flex-1 overflow-y-auto space-y-4">
            {/* Status */}
            <div className={`px-3 py-2 rounded-lg border text-sm ${STATUS[getStatus(activeSession)].color}`}>
              {getStatus(activeSession) === 'full'
                ? <span className="flex items-center gap-1"><CheckCircle size={14} />人力完整</span>
                : <span className="flex items-center gap-1"><AlertTriangle size={14} />
                    缺 {activeSession.staff - activeSession.assigned.length} 人
                  </span>}
            </div>

            {/* Assigned */}
            <div>
              <div className="text-xs text-gray-500 mb-2 font-medium">已排人員</div>
              {activeSession.assigned.map(id => {
                const e = getEmp(id)
                return e ? (
                  <div key={id} className="flex items-center gap-2 py-2 border-b border-gray-100">
                    <div className="w-7 h-7 rounded-full bg-kz-blue text-white flex items-center justify-center text-xs font-bold">
                      {e.name[0]}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-700">{e.name}</div>
                      <div className="text-xs text-gray-400">{e.no} · Group {e.group}</div>
                    </div>
                    <button className="text-xs text-red-400 hover:text-red-600">換人</button>
                  </div>
                ) : null
              })}
            </div>

            {/* Shortage suggestions */}
            {getStatus(activeSession) !== 'full' && (
              <div>
                <div className="text-xs text-gray-500 mb-2 font-medium">🔍 最接近候選人</div>
                {EMPLOYEES.filter(e =>
                  e.certVenues.includes(activeSession.venueId) &&
                  !activeSession.assigned.includes(e.id)
                ).slice(0, 3).map(e => (
                  <div key={e.id} className="flex items-center gap-2 py-2 border-b border-gray-100">
                    <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-xs">
                      {e.name[0]}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-gray-700">{e.name}</div>
                      <div className="text-xs text-orange-500">⏰ 時段需確認</div>
                    </div>
                    <button className="text-xs bg-kz-blue text-white px-2 py-1 rounded hover:bg-blue-700">詢問</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 border-t border-gray-200">
            <button className="w-full bg-kz-green text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700">
              儲存此場次
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
