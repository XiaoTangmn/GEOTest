import type { CompetitorRow } from '../types/m1'

interface CompetitorRankingProps {
  competitors: CompetitorRow[]
  onSelect: (id: string) => void
}

export default function CompetitorRanking({ competitors, onSelect }: CompetitorRankingProps) {
  return (
    <div className="card table-card">
      <div className="card-header">
        <div>
          <h3>竞品排行</h3>
          <p className="card-sub">点击竞品进入竞品分析</p>
        </div>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>排名</th>
              <th>品牌 / 竞品</th>
              <th>提及率</th>
              <th>推荐率</th>
              <th>引用率</th>
              <th>GEO 综合评分</th>
            </tr>
          </thead>
          <tbody>
            {competitors.map((row, index) => (
              <tr
                key={row.id}
                className={`${row.isSelf ? 'row-self' : 'row-clickable'}`}
                onClick={() => onSelect(row.id)}
              >
                <td><span className={`rank-badge ${index === 0 ? 'is-top' : ''}`}>{index + 1}</span></td>
                <td className="cell-keyword">
                  {row.name}
                  {row.isSelf && <span className="self-tag">本品牌</span>}
                </td>
                <td>{row.mentionRate}%</td>
                <td>{row.recommendRate}%</td>
                <td>{row.citationRate}%</td>
                <td><strong>{row.geoScore}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
