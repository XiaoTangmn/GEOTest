import type { EngineName, EngineStat } from '../types/geo'

interface EngineDistributionProps {
  engines: EngineStat[]
  selectedEngine: string
  onSelect: (engine: EngineName | '') => void
}

export default function EngineDistribution({
  engines,
  selectedEngine,
  onSelect,
}: EngineDistributionProps) {
  return (
    <div className="card distribution-card">
      <div className="card-header">
        <div>
          <h3>AI 引擎引用分布</h3>
          <p className="card-sub">点击引擎可筛选监测数据</p>
        </div>
        {selectedEngine && (
          <button type="button" className="link-btn" onClick={() => onSelect('')}>
            清除筛选
          </button>
        )}
      </div>
      <div className="engine-list">
        {engines.map((item) => (
          <button
            type="button"
            key={item.name}
            className={`engine-row ${selectedEngine === item.name ? 'is-selected' : ''}`}
            onClick={() => onSelect(selectedEngine === item.name ? '' : item.name)}
          >
            <div className="engine-row-head">
              <span className="engine-name">
                <span className="engine-dot" style={{ backgroundColor: item.color }} />
                {item.name}
              </span>
              <span className="engine-share">{item.share}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${item.share}%`, backgroundColor: item.color }} />
            </div>
            <div className="engine-meta">
              可见度 {item.visibility} 分 · 引用 {item.citations} 次
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
