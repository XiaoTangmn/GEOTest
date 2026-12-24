import type { CitationItem, EngineName } from '../types/geo'
import { ENGINE_COLORS } from '../constants/geo'

interface CitationFeedProps {
  list: CitationItem[]
  onEngineClick?: (engine: EngineName) => void
}

export default function CitationFeed({ list, onEngineClick }: CitationFeedProps) {
  if (list.length === 0) return <div className="empty-state">暂无引用动态</div>

  return (
    <div className="citation-list">
      {list.map((item) => (
        <div className="citation-item" key={item.id}>
          <div className="citation-head">
            <button
              type="button"
              className="engine-pill"
              style={{ color: ENGINE_COLORS[item.engine], borderColor: `${ENGINE_COLORS[item.engine]}44`, backgroundColor: `${ENGINE_COLORS[item.engine]}14` }}
              onClick={() => onEngineClick?.(item.engine)}
            >
              {item.engine}
            </button>
            <span className="citation-time">{item.time}</span>
          </div>
          <div className="citation-question">Q: {item.question}</div>
          <p className="citation-excerpt">{item.excerpt}</p>
          <div className="citation-source">来源 · {item.source}</div>
        </div>
      ))}
    </div>
  )
}
