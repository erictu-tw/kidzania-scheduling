import { Link2 } from 'lucide-react'
import { SESSION_CONFIG } from '../data/mock'

const integrations = [
  { name: '制服管理系統', url: 'http://localhost:3001', status: true, desc: '員工主檔、認證館別、班表推送' },
  { name: 'Fourz（總部）', url: 'https://www.fourz.net:8443', status: false, desc: 'SSO 登入驗證（需 API 文件）' },
  { name: '104 人資系統', url: '手動匯出', status: true, desc: '班表 CSV 匯入' },
]

export default function Settings() {
  return (
    <div className="p-6 space-y-6 max-w-2xl">
      {/* Integrations */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <Link2 size={15} className="text-kz-blue" /> 系統整合設定
        </div>
        <div className="space-y-3">
          {integrations.map(i => (
            <div key={i.name} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg">
              <div className={`w-2.5 h-2.5 rounded-full ${i.status ? 'bg-green-400' : 'bg-gray-300'}`} />
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-700">{i.name}</div>
                <div className="text-xs text-gray-400">{i.desc}</div>
              </div>
              <code className="text-xs bg-gray-50 px-2 py-1 rounded text-gray-500">{i.url}</code>
              <span className={`text-xs ${i.status ? 'text-green-600' : 'text-gray-400'}`}>
                {i.status ? '已連線' : '未設定'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Labor Law Config */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="font-semibold text-gray-700 mb-4">勞基法規則設定</div>
        <div className="space-y-3 text-sm">
          {[
            { label: '每日正常工時上限（小時）', value: '8' },
            { label: '連續工作 N 小時後強制休息（分鐘）', value: '240 分鐘工作 → 30 分鐘休息' },
            { label: '兩班最小間隔（小時）', value: '11' },
            { label: '最大連續出勤天數', value: '6' },
            { label: '每週總工時上限（全職）', value: '40' },
          ].map(r => (
            <div key={r.label} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <span className="text-gray-600">{r.label}</span>
              <span className="bg-blue-50 text-kz-blue text-xs px-3 py-1 rounded-lg font-medium">{r.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Scheduling rules */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="font-semibold text-gray-700 mb-4">排班業務規則</div>
        <div className="space-y-3 text-sm">
          {[
            { label: '每人每日最多館別數', value: '2 個館' },
            { label: '換館最小緩衝時間（分鐘）', value: `${SESSION_CONFIG.venueSwitchBuffer} 分鐘` },
            { label: '同一館場次間隔（分鐘）', value: `${SESSION_CONFIG.gapBetweenSessions} 分鐘` },
            { label: '首場開始時間錯開方式', value: '同群組各館 +0 / +5 / +10 分鐘' },
            { label: '優先同館連續排班', value: '啟用' },
            { label: '同群組員工優先配對', value: '啟用' },
            { label: '自動平衡週工時', value: '啟用' },
          ].map(r => (
            <div key={r.label} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <span className="text-gray-600">{r.label}</span>
              <span className="bg-green-50 text-green-700 text-xs px-3 py-1 rounded-lg font-medium">{r.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
