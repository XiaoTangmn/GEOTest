import { ENGINES, ENGINE_COLORS } from '../constants/geo'
import type { EngineName, KeywordRow } from '../types/geo'

interface KeywordTableProps {
  list: KeywordRow[]
  total: number
  keyword: string
  engine: string
  onKeywordChange: (value: string) => void
  onEngineChange: (value: EngineName | '') => void
  onCreateClick: () => void
  onViewAll?: () => void
  compact?: boolean
}

const STATUS_LABEL: Record<KeywordRow['status'], string> = {
  rising: '上升',
  stable: '平稳',
  declining: '下降',
}

export default function KeywordTable({
  list,
  total,
  keyword,
  engine,
  onKeywordChange,
  onEngineChange,
  onCreateClick,
  onViewAll,
  compact = false,
}: KeywordTableProps) {
  return (
    <div className="card table-card">
      <div className="card-header">
        <div>
          <h3>关键词监测</h3>
          <p className="card-sub">共 {total} 个监测词 · 数据来自 GET /api/geo/keywords</p>
        </div>
        <div className="table-actions">
          <input
            className="input"
            type="search"
            placeholder="搜索关键词或分类"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
          />
          <select
            className="select"
            value={engine}
            onChange={(e) => onEngineChange(e.target.value as EngineName | '')}
          >
            <option value="">全部引擎</option>
            {ENGINES.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <button type="button" className="btn btn-primary" onClick={onCreateClick}>
            + 新增监测词
          </button>
        </div>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>关键词</th>
              <th>分类</th>
              <th>覆盖引擎</th>
              <th>可见度</th>
              <th>平均顺位</th>
              <th>引用次数</th>
              <th>趋势</th>
            </tr>
          </thead>
          <tbody>
            {list.map((row) => (
              <tr key={row.id}>
                <td className="cell-keyword">{row.keyword}</td>
                <td><span className="category-tag">{row.category}</span></td>
                <td>
                  <div className="engine-tags">
                    {row.engines.map((name) => (
                      <span
                        key={name}
                        className="mini-engine"
                        style={{ color: ENGINE_COLORS[name], backgroundColor: `${ENGINE_COLORS[name]}14` }}
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <div className="visibility-cell">
                    <div className="mini-track">
                      <div className="mini-fill" style={{ width: `${row.visibility}%` }} />
                    </div>
                    <span>{row.visibility}</span>
                  </div>
                </td>
                <td>第 {row.avgRank} 位</td>
                <td>{row.citations}</td>
                <td>
                  <span className={`delta delta-${row.status}`}>
                    {row.delta > 0 ? '+' : ''}{row.delta}% · {STATUS_LABEL[row.status]}
                  </span>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={7} className="table-empty">没有匹配的关键词，请调整筛选条件</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {compact && onViewAll && (
        <div className="card-footer">
          <button type="button" className="link-btn" onClick={onViewAll}>
            查看全部关键词 →
          </button>
        </div>
      )}
    </div>
  )
}
