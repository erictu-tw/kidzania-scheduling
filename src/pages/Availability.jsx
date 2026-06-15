import { useState, useEffect } from 'react'
import { EMPLOYEES } from '../data/mock'
import { Check, X, Lock, Clock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useWeeks } from '../hooks/useWeeks'

// 07:00 ~ 22:00, every 30 min
const SLOTS = []
for (let h = 7; h <= 21; h++) {
  SLOTS.push(`${String(h).padStart(2,'0')}:00`)
  SLOTS.push(`${String(h).padStart(2,'0')}:30`)
}
SLOTS.push('22:00')
const SELECTABLE = SLOTS.slice(0, -1)

const DAYS = ['週一', '週二', '週三', '週四', '週五', '週六', '週日']

function slotInRange(si, ranges) {
  return ranges.some(r => si >= r.start && si <= r.end)
}
function mergeRanges(ranges) {
  if (!ranges.length) return []
  const sorted = [...ranges].sort((a, b) => a.start - b.start)
  const merged = [sorted[0]]
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1]
    if (sorted[i].start <= last.end + 1) last.end = Math.max(last.end, sorted[i].end)
    else merged.push({ ...sorted[i] })
  }
  return merged
}

// ── Employee fill grid ────────────────────────────────────────────────────────
function FillGrid({ ranges, setRanges, weekDates, locked }) {
  const [pending, setPending] = useState(null)
  const [hoverSlot, setHoverSlot] = useState(null)

  function handleSlotClick(di, si) {
    if (locked) return
    if (!pending) {
      setPending({ day: di, slot: si })
    } else if (pending.day !== di) {
      setPending({ day: di, slot: si })
    } else {
      const start = Math.min(pending.slot, si)
      const end   = Math.max(pending.slot, si)
      setRanges(prev => prev.map((r, idx) =>
        idx === di ? mergeRanges([...r, { start, end }]) : r
      ))
      setPending(null)
      setHoverSlot(null)
    }
  }

  function isPreview(di, si) {
    if (!pending || pending.day !== di || !hoverSlot || hoverSlot.day !== di) return false
    const s = Math.min(pending.slot, hoverSlot.slot)
    const e = Math.max(pending.slot, hoverSlot.slot)
    return si >= s && si <= e
  }

  function removeRange(di, ri) {
    if (locked) return
    setRanges(prev => prev.map((r, idx) => idx === di ? r.filter((_, i) => i !== ri) : r))
  }

  function clearDay(di) {
    if (locked) return
    setRanges(prev => prev.map((r, idx) => idx === di ? [] : r))
    if (pending?.day === di) setPending(null)
  }

  function setWholeDay(di) {
    if (locked) return
    setRanges(prev => prev.map((r, idx) =>
      idx === di ? [{ start: 0, end: SELECTABLE.length - 1 }] : r
    ))
    if (pending?.day === di) setPending(null)
  }

  const totalHours = (di) => (ranges[di].reduce((a, r) => a + (r.end - r.start + 1), 0) * 0.5).toFixed(1)

  return (
    <>
      <div className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto ${locked ? 'opacity-60' : ''}`}>
        <table className="text-xs border-collapse w-full select-none">
          <thead>
            <tr className="bg-gray-50 sticky top-0 z-10">
              <th className="sticky left-0 bg-gray-50 border-b border-r border-gray-200 px-3 py-2 w-14 text-gray-400">時段</th>
              {DAYS.map((d, di) => (
                <th key={d} className="border-b border-gray-200 px-2 py-2 text-center min-w-[90px]">
                  <div className="font-medium text-gray-700">{d}</div>
                  <div className="text-gray-400 font-normal">{weekDates[di]}</div>
                  <div className={`font-medium mt-0.5 ${totalHours(di) === '0.0' ? 'text-gray-400' : 'text-kz-blue'}`}>
                    {totalHours(di)}h
                  </div>
                  {!locked && (
                    <div className="flex gap-1 justify-center mt-1">
                      <button onClick={() => setWholeDay(di)} className="text-[10px] text-green-600 hover:underline">全天</button>
                      <span className="text-gray-300">|</span>
                      <button onClick={() => clearDay(di)} className="text-[10px] text-red-400 hover:underline">清除</button>
                    </div>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SELECTABLE.map((slot, si) => (
              <tr key={slot} className={si % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                <td className="sticky left-0 bg-inherit border-r border-gray-200 px-2 py-0 text-gray-400 text-right whitespace-nowrap">{slot}</td>
                {DAYS.map((_, di) => {
                  const on = slotInRange(si, ranges[di])
                  const preview = isPreview(di, si)
                  const isPendingStart = pending?.day === di && pending?.slot === si
                  return (
                    <td key={di}
                      className={`border border-gray-100 p-0.5 ${locked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                      onClick={() => handleSlotClick(di, si)}
                      onMouseEnter={() => !locked && setHoverSlot({ day: di, slot: si })}>
                      <div className={`h-5 rounded transition-colors
                        ${isPendingStart ? 'bg-kz-yellow ring-2 ring-kz-blue' :
                          on      ? 'bg-kz-blue/80' :
                          preview ? 'bg-kz-blue/30' :
                          locked  ? 'bg-gray-50' :
                                    'hover:bg-gray-100'}`} />
                    </td>
                  )
                })}
              </tr>
            ))}
            <tr>
              <td className="sticky left-0 bg-white border-r border-t border-gray-200 px-2 py-1 text-gray-400 text-right">22:00</td>
              {DAYS.map((_, di) => <td key={di} className="border-t border-gray-100" />)}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Range summary */}
      <div className="grid grid-cols-7 gap-2">
        {DAYS.map((d, di) => (
          <div key={d} className="bg-white rounded-lg border border-gray-100 p-2 text-xs">
            <div className="font-medium text-gray-600 mb-1">{d}</div>
            {ranges[di].length === 0
              ? <div className="text-gray-300">未設定</div>
              : ranges[di].map((r, ri) => (
                <div key={ri} className="flex items-center justify-between bg-blue-50 rounded px-1.5 py-0.5 mb-1 text-kz-blue">
                  <span>{SLOTS[r.start]}–{SLOTS[r.end + 1] ?? '22:00'}</span>
                  {!locked && (
                    <button onClick={() => removeRange(di, ri)} className="ml-1 text-gray-400 hover:text-red-400">
                      <X size={10} />
                    </button>
                  )}
                </div>
              ))
            }
          </div>
        ))}
      </div>
    </>
  )
}

// ── Manager overview ──────────────────────────────────────────────────────────
function ManagerOverview({ user, CAN }) {
  // Which employees this manager can see
  const visibleEmps = CAN.editAllGroups(user.role)
    ? EMPLOYEES
    : EMPLOYEES.filter(e => e.group === user.group)

  // Demo: first 6 have "filled", rest haven't
  const filledIds = new Set(visibleEmps.slice(0, Math.ceil(visibleEmps.length * 0.6)).map(e => e.id))

  const filledCount = visibleEmps.filter(e => filledIds.has(e.id)).length

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-700">填報狀況</h2>
        <div className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1 text-green-600">
            <Check size={14} /> 已填 {filledCount} 人
          </span>
          <span className="flex items-center gap-1 text-gray-400">
            <X size={14} /> 未填 {visibleEmps.length - filledCount} 人
          </span>
          <button className="text-xs text-kz-blue border border-kz-blue/30 px-3 py-1 rounded-lg hover:bg-blue-50">
            一鍵催填
          </button>
        </div>
      </div>

      <div className="space-y-1">
        {visibleEmps.map(e => {
          const filled = filledIds.has(e.id)
          return (
            <div key={e.id} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
              ${filled ? 'bg-green-50' : 'bg-gray-50'}`}>
              <div className="w-7 h-7 rounded-full bg-kz-blue text-white flex items-center justify-center text-xs font-bold shrink-0">
                {e.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-medium text-gray-700">{e.name}</span>
                <span className="text-gray-400 text-xs ml-2">{e.no} · Group {e.group}</span>
              </div>
              {filled ? (
                <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                  <Check size={12} /> 已填寫
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <X size={12} /> 未填寫
                  </span>
                  <button className="text-xs text-orange-500 border border-orange-200 px-2 py-0.5 rounded hover:bg-orange-50">
                    催填
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function Availability({ selectedWeek = 2 }) {
  const { user, CAN } = useAuth()
  const weeks = useWeeks()
  const week = weeks[selectedWeek]
  const isLocked = week.locked && !CAN.overrideLock(user.role)

  const isManager = CAN.editOwnGroup(user.role)
  // Managers default to overview tab; ZV/館長 only see their own fill tab
  const [viewMode, setViewMode] = useState(() => isManager ? 'manager' : 'employee')

  // Reset viewMode when user role changes
  useEffect(() => {
    setViewMode(isManager ? 'manager' : 'employee')
  }, [user.id, user.role])

  const [ranges, setRanges] = useState(() => Array.from({ length: 7 }, () => []))
  const [saved, setSaved] = useState(false)

  // Generate week dates for header
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(week.weekStart)
    d.setDate(d.getDate() + i)
    return `${d.getMonth() + 1}/${d.getDate()}`
  })

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="p-6 space-y-4">

      {/* Lock banner */}
      {isLocked && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700">
          <Lock size={15} />
          <span><strong>{week.label}（{week.dateRange}）</strong> 已鎖定，無法修改可用時段。</span>
        </div>
      )}

      {/* Mode tabs — only managers see the overview tab */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-4">
        <div className="flex bg-gray-100 rounded-lg p-0.5 text-sm">
          <button onClick={() => setViewMode('employee')}
            className={`px-4 py-1.5 rounded-md transition-all ${viewMode === 'employee' ? 'bg-white shadow text-kz-blue font-medium' : 'text-gray-500'}`}>
            {isManager ? '自己填報' : '填報可用時段'}
          </button>
          {isManager && (
            <button onClick={() => setViewMode('manager')}
              className={`px-4 py-1.5 rounded-md transition-all ${viewMode === 'manager' ? 'bg-white shadow text-kz-blue font-medium' : 'text-gray-500'}`}>
              成員填報狀況
            </button>
          )}
        </div>

        {viewMode === 'employee' && (
          <div className="ml-2 text-xs text-gray-500 flex items-center gap-1">
            <Clock size={12} />
            以 <strong className="mx-1">{user.name}</strong> 身份填報
          </div>
        )}
      </div>

      {viewMode === 'employee' ? (
        <>
          {/* Instruction */}
          {!isLocked && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-sm text-kz-blue flex items-center gap-2">
              <Clock size={14} />
              <span>點第一格設定<strong>開始</strong>，再點另一格設定<strong>結束</strong>，中間自動全選。同一天可建立多個時段。</span>
            </div>
          )}

          <FillGrid
            ranges={ranges}
            setRanges={setRanges}
            weekDates={weekDates}
            locked={isLocked}
          />

          {!isLocked && (
            <div className="flex justify-end">
              <button onClick={handleSave}
                className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${saved
                    ? 'bg-green-500 text-white'
                    : 'bg-kz-blue text-white hover:bg-blue-700'}`}>
                {saved ? '✓ 已儲存' : '儲存可用時段'}
              </button>
            </div>
          )}
        </>
      ) : (
        <ManagerOverview user={user} CAN={CAN} />
      )}
    </div>
  )
}
