import type { DashboardMetric, MetricKey } from '../types/m1'

interface DashboardMetricsProps {
  metrics: DashboardMetric[]
  onSelect: (key: MetricKey) => void
}

export default function DashboardMetrics({ metrics, onSelect }: DashboardMetricsProps) {
  return (
    <div className="metric-grid metric-grid-5">
      {metrics.map((item) => (
        <button
          type="button"
          key={item.key}
          className="card metric-card metric-card-clickable"
          onClick={() => onSelect(item.key)}
          title={item.desc}
        >
          <div className="metric-head">
            <span className="metric-label">{item.label}</span>
            <span className="metric-arrow">↗</span>
          </div>
          <div className="metric-value">
            {item.value}
            <span className="metric-unit">{item.unit}</span>
          </div>
          <div className="metric-foot">
            <span className={`change-tag ${item.change > 0 ? 'is-up' : item.change < 0 ? 'is-down' : 'is-flat'}`}>
              {item.change > 0 ? '↑ +' : item.change < 0 ? '↓ ' : ''}{item.change}{item.unit === '分' ? ' 分' : ' pp'}
            </span>
            <span className="metric-sample">样本 {item.sampleSize.toLocaleString('zh-CN')}</span>
          </div>
          <div className="metric-desc">{item.desc}</div>
        </button>
      ))}
    </div>
  )
}
