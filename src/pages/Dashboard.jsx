import { Users, CalendarDays, AlertTriangle, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import { VENUES, EMPLOYEES, GROUPS } from '../data/mock'

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-gray-500 mb-1">{label}</p>
        <p className={`text-2xl font-bold ${color}`}>{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className={`p-2.5 rounded-lg bg-gray-50`}>
        <Icon size={20} className={color} />
      </div>
    </div>
  </div>
)

const alerts = [
  { type: 'error',   msg: '航空館 10:00 場次尚未補齊人力（缺 1 人）' },
  { type: 'warning', msg: '陳小明本週已排 36h，接近上限' },
  { type: 'warning', msg: '3 名員工尚未填寫下週可用時段' },
  { type: 'ok',      msg: '消防館本週場次人力已完整配對' },
]

export default function Dashboard() {
  return (
    <div className="p-6 space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users}       label="員工人數"   value={EMPLOYEES.length} sub="共 8 群組"        color="text-kz-blue" />
        <StatCard icon={CalendarDays} label="場館數量"  value={VENUES.length}    sub="43 館（示範 16）" color="text-kz-green" />
        <StatCard icon={AlertTriangle} label="人力缺口" value="3"                sub="本週未補齊場次"   color="text-kz-orange" />
        <StatCard icon={CheckCircle}  label="配對完成率" value="87%"             sub="本週班表草稿"     color="text-kz-blue" />
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Alerts */}
        <div className="col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <AlertTriangle size={15} className="text-kz-orange" /> 待處理提醒
          </h2>
          <div className="space-y-2">
            {alerts.map((a, i) => (
              <div key={i} className={`flex items-start gap-2.5 px-3 py-2.5 rounded-lg text-sm
                ${a.type === 'error'   ? 'bg-red-50 text-red-700' :
                  a.type === 'warning' ? 'bg-orange-50 text-orange-700' :
                                         'bg-green-50 text-green-700'}`}>
                {a.type === 'ok'
                  ? <CheckCircle size={14} className="mt-0.5 shrink-0" />
                  : <AlertTriangle size={14} className="mt-0.5 shrink-0" />}
                {a.msg}
              </div>
            ))}
          </div>
        </div>

        {/* Groups summary */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-700 mb-3">群組狀態</h2>
          <div className="space-y-2">
            {GROUPS.map(g => (
              <div key={g.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{g.name}</span>
                <span className="text-xs text-gray-400">{g.manager}</span>
                <span className="w-2 h-2 rounded-full bg-green-400" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly quick view */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h2 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <TrendingUp size={15} className="text-kz-blue" /> 本週員工工時概況
        </h2>
        <div className="space-y-2">
          {EMPLOYEES.map(e => {
            const pct = Math.round(Math.random() * 60 + 20)
            const over = pct > 90
            return (
              <div key={e.id} className="flex items-center gap-3">
                <span className="w-16 text-xs text-gray-500 shrink-0">{e.no}</span>
                <span className="w-20 text-xs text-gray-700 shrink-0">{e.name}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${over ? 'bg-kz-red' : 'bg-kz-blue'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className={`text-xs w-8 text-right ${over ? 'text-kz-red font-semibold' : 'text-gray-500'}`}>
                  {Math.round(pct * e.maxHours / 100)}h
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
