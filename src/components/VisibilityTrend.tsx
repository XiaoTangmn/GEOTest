import { useState } from 'react'
import type { MetricKey } from '../types/m1'
import type { TrendPoint } from '../types/m1'

interface VisibilityTrendProps {
  data: TrendPoint[]
}

const VIEW_W = 720
const VIEW_H = 240
const PAD = { top: 20, right: 18, bottom: 30, left: 44 }
const PLOT_W = VIEW_W - PAD.left - PAD.right
const PLOT_H = VIEW_H - PAD.top - PAD.bottom

const SERIES: Array<{ key: MetricKey; label: string }> = [
  { key: 'geoScore', label: 'GEO 综合评分' },
  { key: 'mentionRate', label: '提及率' },
  { key: 'recommendRate', label: '推荐率' },
  { key: 'citationRate', label: '引用率' },
  { key: 'positiveRate', label: '正面情感率' },
]

export default function VisibilityTrend({ data }: VisibilityTrendProps) {
  const [series, setSeries] = useState<MetricKey>('geoScore')
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const [selected, setSelected] = useState<TrendPoint | null>(null)

  if (data.length === 0) return <div className="empty-state">暂无趋势数据</div>

  const values = data.map((point) => point[series])
  const min = series === 'geoScore' ? 0 : Math.max(0, Math.floor(Math.min(...values) - 5))
  const max = series === 'geoScore' ? 100 : Math.min(100, Math.ceil(Math.max(...values) + 5))
  const span = max - min || 1
  const x = (index: number) => PAD.left + (index / Math.max(1, data.length - 1)) * PLOT_W
  const y = (value: number) => PAD.top + PLOT_H - ((value - min) / span) * PLOT_H

  const linePath = data.map((point, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(point[series])}`).join(' ')
  const areaPath = `${linePath} L${x(data.length - 1)},${PAD.top + PLOT_H} L${x(0)},${PAD.top + PLOT_H} Z`
  const hovered = hoverIndex !== null ? data[hoverIndex] : null
  const labelStep = Math.max(1, Math.ceil(data.length / 6))

  return (
    <div className="card chart-card">
      <div className="card-header">
        <div>
          <h3>品牌可见性趋势</h3>
          <p className="card-sub">点击任意数据点查看当日明细</p>
        </div>
        <select
          className="select select-compact"
          value={series}
          onChange={(e) => setSeries(e.target.value as MetricKey)}
          aria-label="趋势指标"
        >
          {SERIES.map((item) => (
            <option key={item.key} value={item.key}>{item.label}</option>
          ))}
        </select>
      </div>

      <div className="chart-wrap">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="trend-svg" role="img" aria-label="品牌可见性趋势图">
          <defs>
            <linearGradient id="areaFillM1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.01" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4].map((step) => {
            const value = min + (step / 4) * span
            const gy = y(value)
            return (
              <g key={step}>
                <line x1={PAD.left} x2={VIEW_W - PAD.right} y1={gy} y2={gy} className="grid-line" />
                <text x={PAD.left - 8} y={gy + 4} textAnchor="end" className="axis-text">{Math.round(value)}</text>
              </g>
            )
          })}
          <path d={areaPath} fill="url(#areaFillM1)" />
          <path d={linePath} className="trend-line" />
          {data.map((point, index) => {
            const isSelected = selected?.date === point.date
            return (
              <g key={point.date}>
                {index % labelStep === 0 || index === data.length - 1 ? (
                  <text x={x(index)} y={VIEW_H - 8} textAnchor="middle" className="axis-text">{point.date.slice(5)}</text>
                ) : null}
                <circle
                  cx={x(index)}
                  cy={y(point[series])}
                  r={isSelected || hoverIndex === index ? 5 : 2.5}
                  className={`trend-dot ${isSelected ? 'is-selected' : ''}`}
                />
                <circle
                  cx={x(index)}
                  cy={y(point[series])}
                  r={14}
                  fill="transparent"
                  className="trend-hit"
                  onMouseEnter={() => setHoverIndex(index)}
                  onMouseLeave={() => setHoverIndex(null)}
                  onClick={() => setSelected(point)}
                />
              </g>
            )
          })}
        </svg>

        {hovered && hoverIndex !== null && (
          <div
            className="chart-tooltip"
            style={{ left: `${(x(hoverIndex) / VIEW_W) * 100}%`, top: `${(y(hovered[series]) / VIEW_H) * 100}%` }}
          >
            <strong>{hovered.date}</strong>
            <span>GEO 评分 {hovered.geoScore} 分 · 样本 {hovered.sampleSize}</span>
          </div>
        )}
      </div>

      {selected && (
        <div className="day-detail">
          <div className="day-detail-head">
            <strong>{selected.date} 当日明细</strong>
            <button type="button" className="link-btn" onClick={() => setSelected(null)}>关闭</button>
          </div>
          <div className="day-detail-grid">
            <span>提及率 <b>{selected.mentionRate}%</b></span>
            <span>推荐率 <b>{selected.recommendRate}%</b></span>
            <span>引用率 <b>{selected.citationRate}%</b></span>
            <span>正面情感率 <b>{selected.positiveRate}%</b></span>
            <span>GEO 评分 <b>{selected.geoScore} 分</b></span>
            <span>样本量 <b>{selected.sampleSize.toLocaleString('zh-CN')}</b></span>
          </div>
        </div>
      )}
    </div>
  )
}
