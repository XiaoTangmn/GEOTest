import { ENGINE_COLORS } from '../constants/geo'
import type { PlatformName, PlatformStat } from '../types/m1'

interface PlatformDistributionProps {
  platforms: PlatformStat[]
  onSelect: (name: PlatformName) => void
}

export default function PlatformDistribution({ platforms, onSelect }: PlatformDistributionProps) {
  const maxScore = Math.max(100, ...platforms.map((item) => item.geoScore))

  return (
    <div className="card distribution-card">
      <div className="card-header">
        <div>
          <h3>AI 平台分布</h3>
          <p className="card-sub">点击平台进入该平台分析</p>
        </div>
      </div>
      <div className="platform-list">
        {platforms.map((item) => (
          <button
            type="button"
            key={item.name}
            className="platform-row"
            onClick={() => onSelect(item.name)}
          >
            <div className="engine-row-head">
              <span className="engine-name">
                <span className="engine-dot" style={{ backgroundColor: ENGINE_COLORS[item.name] }} />
                {item.name}
              </span>
              <span className="engine-share">{item.geoScore} 分 ↗</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${(item.geoScore / maxScore) * 100}%`, backgroundColor: ENGINE_COLORS[item.name] }}
              />
            </div>
            <div className="engine-meta">
              提及 {item.mentionRate}% · 推荐 {item.recommendRate}% · 引用 {item.citationRate}% · 样本 {item.sampleSize}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
