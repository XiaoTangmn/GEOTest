import type { DateRange, NavKey } from '../types/geo'

interface TopbarProps {
  active: NavKey
  range: DateRange
  onRangeChange: (range: DateRange) => void
  onRefresh: () => void
  refreshing: boolean
  updatedAt: string
}

const TITLES: Record<NavKey, string> = {
  overview: '数据概览',
  keywords: '关键词监测',
  citations: '引用动态',
  engines: '引擎诊断',
}

const RANGES: Array<{ value: DateRange; label: string }> = [
  { value: '7d', label: '近 7 天' },
  { value: '30d', label: '近 30 天' },
  { value: '90d', label: '近 90 天' },
]

export default function Topbar({
  active,
  range,
  onRangeChange,
  onRefresh,
  refreshing,
  updatedAt,
}: TopbarProps) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>GEO 工作台</span>
        <span className="breadcrumb-sep">/</span>
        <strong>{TITLES[active]}</strong>
      </div>

      <div className="topbar-actions">
        {updatedAt && <span className="updated-at">更新于 {updatedAt}</span>}
        <div className="segmented" role="group" aria-label="时间范围">
          {RANGES.map((item) => (
            <button
              key={item.value}
              type="button"
              className={range === item.value ? 'is-active' : ''}
              onClick={() => onRangeChange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button className="btn btn-ghost" type="button" onClick={onRefresh} disabled={refreshing}>
          {refreshing ? '刷新中...' : '刷新数据'}
        </button>
        <div className="avatar" title="当前用户">唐</div>
      </div>
    </header>
  )
}
