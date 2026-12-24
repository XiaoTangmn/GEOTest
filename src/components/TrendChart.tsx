import { useState } from 'react'
import type { TrendPoint } from '../types/geo'

interface TrendChartProps {
  data: TrendPoint[]
}

type SeriesKey = 'visibility' | 'citations'

const VIEW_W = 720
const VIEW_H = 240
const PAD = { top: 20, right: 18, bottom: 30, left: 44 }
const PLOT_W = VIEW_W - PAD.left - PAD.right
const PLOT_H = VIEW_H - PAD.top - PAD.bottom

export default function TrendChart({ data }: TrendChartProps) {
  const [series, setSeries] = useState<SeriesKey>('visibility')
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (data.length === 0) return <div className="empty-state">暂无趋势数据</div>

  const values = data.map((point) => point[series])
  const min = series === 'visibility' ? 0 : Math.floor(Math.min(...values) * 0.85)
  const max = series === 'visibility' ? 100 : Math.ceil(Math.max(...values) * 1.1)
  const span = max - min || 1

  const x = (index: number) => PAD.left + (index / Math.max(1, data.length - 1)) * PLOT_W
  const y = (value: number) => PAD.top + PLOT_H - ((value - min) / span) * PLOT_H

  const linePath = data.map((point, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(point[series])}`).join(' ')
  const areaPath = `${linePath} L${x(data.length - 1)},${PAD.top + PLOT_H} L${x(0)},${PAD.top + PLOT_H} Z`
  const active = activeIndex !== null ? data[activeIndex] : null
  const labelStep = Math.max(1, Math.ceil(data.length / 6))

  return (
    <div className="card chart-card">
      <div className="card-header">
        <div>
          <h3>可见度趋势</h3>
          <p className="card-sub">按所选周期展示 AI 可见度与引用量变化</p>
        </div>
        <div className="segmented segmented-sm" role="group" aria-label="趋势指标">
          <button type="button" className={series === 'visibility' ? 'is-active' : ''} onClick={() => setSeries('visibility')}>
            可见度指数
          </button>
          <button type="button" className={series === 'citations' ? 'is-active' : ''} onClick={() => setSeries('citations')}>
            被引用次数
          </button>
        </div>
      </div>

      <div className="chart-wrap">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="trend-svg" role="img" aria-label="可见度趋势折线图">
          <defs>
            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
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
                <text x={PAD.left - 8} y={gy + 4} textAnchor="end" className="axis-text">
                  {Math.round(value)}
                </text>
              </g>
            )
          })}

          <path d={areaPath} fill="url(#areaFill)" />
          <path d={linePath} className="trend-line" />

          {data.map((point, i) => (
            <g key={point.date}>
              {i % labelStep === 0 || i === data.length - 1 ? (
                <text x={x(i)} y={VIEW_H - 8} textAnchor="middle" className="axis-text">
                  {point.date}
                </text>
              ) : null}
              <circle cx={x(i)} cy={y(point[series])} r={activeIndex === i ? 5 : 2.5} className="trend-dot" />
              <circle
                cx={x(i)}
                cy={y(point[series])}
                r={14}
                fill="transparent"
                onMouseEnter={() => setActiveIndex(i)}
                onMouseLeave={() => setActiveIndex(null)}
              />
            </g>
          ))}
        </svg>

        {active && activeIndex !== null && (
          <div
            className="chart-tooltip"
            style={{ left: `${(x(activeIndex) / VIEW_W) * 100}%`, top: `${(y(active[series]) / VIEW_H) * 100}%` }}
          >
            <strong>{active.date}</strong>
            <span>可见度 {active.visibility} 分</span>
            <span>引用 {active.citations} 次</span>
          </div>
        )}
      </div>
    </div>
  )
}
