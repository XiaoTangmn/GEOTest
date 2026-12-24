import type { DateRange } from '../types/geo'
import type { DashboardFilter } from '../types/m1'

interface FilterBarProps {
  filter: DashboardFilter
  isAggregate: boolean
  scopeLabel: string
  sampleSize: number
  updatedAt: string
  onFilterChange: (patch: Partial<DashboardFilter>) => void
}

const RANGES: Array<{ value: DateRange; label: string }> = [
  { value: '7d', label: '近 7 天' },
  { value: '30d', label: '近 30 天' },
  { value: '90d', label: '近 90 天' },
  { value: 'custom', label: '自定义' },
]

export default function FilterBar({
  filter,
  isAggregate,
  scopeLabel,
  sampleSize,
  updatedAt,
  onFilterChange,
}: FilterBarProps) {
  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="filter-bar">
      <div className="filter-left">
        <div className="segmented" role="group" aria-label="时间范围">
          {RANGES.map((item) => (
            <button
              key={item.value}
              type="button"
              className={filter.range === item.value ? 'is-active' : ''}
              onClick={() => onFilterChange({ range: item.value })}
            >
              {item.label}
            </button>
          ))}
        </div>
        {filter.range === 'custom' && (
          <div className="custom-dates">
            <input
              type="date"
              className="input input-date"
              value={filter.startDate ?? ''}
              max={filter.endDate ?? today}
              onChange={(e) => onFilterChange({ startDate: e.target.value })}
            />
            <span>至</span>
            <input
              type="date"
              className="input input-date"
              value={filter.endDate ?? ''}
              min={filter.startDate ?? undefined}
              max={today}
              onChange={(e) => onFilterChange({ endDate: e.target.value })}
            />
          </div>
        )}
        {isAggregate && (
          <span className="aggregate-tag" title="多项目合并后的汇总指标，与单项目指标口径不同">
            汇总指标（多项目合并）
          </span>
        )}
      </div>

      <div className="filter-right">
        <span className="scope-label">{scopeLabel}</span>
        <span className="meta-chip">样本量 {sampleSize.toLocaleString('zh-CN')}</span>
        <span className="meta-chip">更新于 {updatedAt}</span>
      </div>
    </div>
  )
}
