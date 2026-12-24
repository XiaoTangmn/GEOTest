import type { MetricItem } from '../types/geo'

interface MetricCardsProps {
  metrics: MetricItem[]
}

const ICONS: Record<MetricItem['key'], string> = {
  visibility: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z',
  citations: 'M6 3h12v18l-6-4-6 4z',
  rank: 'M4 20h16M7 16V8m5 8V4m5 12v-6',
  engines: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 0v18M3 12h18',
}

function isPositive(item: MetricItem): boolean {
  if (item.key === 'engines') return false
  if (item.key === 'rank') return item.change < 0
  return item.change > 0
}

export default function MetricCards({ metrics }: MetricCardsProps) {
  return (
    <div className="metric-grid">
      {metrics.map((item) => {
        const positive = isPositive(item)
        const changeText = item.change === 0 ? '持平' : `${item.change > 0 ? '+' : ''}${item.change}%`
        return (
          <div className="card metric-card" key={item.key}>
            <div className="metric-head">
              <span className="metric-label">{item.label}</span>
              <span className={`metric-icon metric-icon-${item.key}`}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={ICONS[item.key]} />
                </svg>
              </span>
            </div>
            <div className="metric-value">
              {item.value}
              <span className="metric-unit">{item.unit}</span>
            </div>
            <div className="metric-foot">
              <span className={`change-tag ${item.change === 0 ? 'is-flat' : positive ? 'is-up' : 'is-down'}`}>
                {item.change !== 0 && <span>{item.change > 0 ? '↑' : '↓'}</span>}
                {changeText}
              </span>
              <span className="metric-desc" title={item.desc}>较上一周期</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
