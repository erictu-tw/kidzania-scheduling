import { useState } from 'react'
import { EMPLOYEES, VENUES, GROUPS } from '../data/mock'
import { Search, Filter, CheckCircle, XCircle } from 'lucide-react'

export default function Staff() {
  const [search, setSearch] = useState('')
  const [filterGroup, setFilterGroup] = useState('all')
  const [selected, setSelected] = useState(null)

  const filtered = EMPLOYEES.filter(e =>
    (filterGroup === 'all' || e.group === filterGroup) &&
    (e.name.includes(search) || e.no.includes(search))
  )

  // Group the list by group id, in GROUPS order
  const grouped = GROUPS
    .map(g => ({ group: g, members: filtered.filter(e => e.group === g.id) }))
    .filter(({ members }) => members.length > 0)

  const emp = selected ? EMPLOYEES.find(e => e.id === selected) : null

  return (
    <div className="p-6 flex gap-4 h-[calc(100vh-56px)]">
      {/* List */}
      <div className="w-72 shrink-0 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
        {/* Search bar */}
        <div className="p-3 border-b border-gray-100 flex gap-2">
          <div className="flex-1 flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5">
            <Search size={13} className="text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="搜尋姓名 / 編號"
              className="text-sm flex-1 outline-none placeholder-gray-300" />
          </div>
          <select value={filterGroup} onChange={e => setFilterGroup(e.target.value)}
            className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none">
            <option value="all">全部</option>
            {GROUPS.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>

        {/* Employee list, sectioned by group */}
        <div className="flex-1 overflow-y-auto">
          {grouped.map(({ group, members }) => (
            <div key={group.id}>
              <div className="sticky top-0 z-10 flex items-center gap-2 px-4 py-1.5 bg-gray-100 border-b border-gray-200 text-xs">
                <span className="font-semibold text-gray-600">{group.name}</span>
                <span className="text-gray-400">{group.manager}</span>
                <span className="ml-auto text-gray-400">{members.length} 人</span>
              </div>
              {members.map(e => (
                <button key={e.id} onClick={() => setSelected(e.id)}
                  className={`w-full text-left flex items-center gap-3 px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors
                    ${selected === e.id ? 'bg-blue-50 border-l-4 border-l-kz-blue' : ''}`}>
                  <div className="w-9 h-9 rounded-full bg-kz-blue text-white flex items-center justify-center font-bold text-sm">
                    {e.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-700 text-sm">{e.name}</div>
                    <div className="text-xs text-gray-400">{e.no} · {e.type === 'full' ? '全職' : '工讀'}</div>
                  </div>
                  <div className="text-xs text-gray-400">{e.certVenues.length} 館</div>
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-gray-100 text-xs text-gray-400 text-center">
          共 {filtered.length} 人
        </div>
      </div>

      {/* Detail */}
      {emp ? (
        <div className="flex-1 space-y-4 overflow-y-auto">
          {/* Basic info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-full bg-kz-blue text-white flex items-center justify-center text-xl font-bold">
                {emp.name[0]}
              </div>
              <div>
                <div className="text-lg font-bold text-gray-800">{emp.name}</div>
                <div className="text-sm text-gray-500">{emp.no} · Group {emp.group} · {emp.type === 'full' ? '全職' : '工讀'}</div>
              </div>
              <div className="ml-auto flex gap-2">
                <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">正常</span>
                <button className="text-xs border border-gray-200 px-3 py-1 rounded-lg hover:bg-gray-50">編輯</button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1">每日工時上限</div>
                <div className="font-semibold text-gray-700">{emp.maxHours} 小時</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1">認證館別數</div>
                <div className="font-semibold text-gray-700">{emp.certVenues.length} 館</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1">本週已排</div>
                <div className="font-semibold text-gray-700">{Math.round(Math.random()*4+2)} 小時</div>
              </div>
            </div>
          </div>

          {/* Certifications */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="font-semibold text-gray-700 mb-3">館別認證</div>
            <div className="grid grid-cols-2 gap-2">
              {VENUES.map(v => {
                const certified = emp.certVenues.includes(v.id)
                return (
                  <div key={v.id}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs
                      ${certified
                        ? 'border-green-200 bg-green-50 text-green-700'
                        : 'border-gray-100 bg-gray-50 text-gray-400'}`}>
                    {certified
                      ? <CheckCircle size={12} />
                      : <XCircle size={12} />}
                    <span className="font-medium">{v.code}</span>
                    <span>{v.name}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Labor law status */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="font-semibold text-gray-700 mb-3">勞基法合規狀態（本週）</div>
            <div className="space-y-2 text-sm">
              {[
                ['每日最高工時', '8h', true],
                ['連續出勤天數', '4 天（≤6）', true],
                ['兩班間隔 ≥11h', '符合', true],
                ['每週 40h 上限', `${Math.round(Math.random()*10+28)}h / 40h`, true],
                ['例假日安排', '週日休', true],
              ].map(([label, val, ok]) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <span className="text-gray-600">{label}</span>
                  <span className={`flex items-center gap-1.5 text-xs font-medium ${ok ? 'text-green-600' : 'text-red-500'}`}>
                    {ok ? <CheckCircle size={12} /> : <XCircle size={12} />}
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center text-gray-400 text-sm">
          選擇員工查看詳細資料
        </div>
      )}
    </div>
  )
}
