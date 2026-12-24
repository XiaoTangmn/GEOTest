import type { MonitorRecord } from '../types/m1'

interface MonitorRecordsProps {
  records: MonitorRecord[]
}

const SENTIMENT_LABEL: Record<MonitorRecord['sentiment'], string> = {
  positive: '正面',
  neutral: '中性',
  negative: '负面',
}

export default function MonitorRecords({ records }: MonitorRecordsProps) {
  return (
    <div className="card table-card">
      <div className="card-header">
        <div>
          <h3>最新监测记录</h3>
          <p className="card-sub">按时间倒序展示各 AI 平台问答抽样结果</p>
        </div>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>时间</th>
              <th>AI 平台</th>
              <th>监测问题</th>
              <th>提及</th>
              <th>推荐</th>
              <th>引用</th>
              <th>情感</th>
            </tr>
          </thead>
          <tbody>
            {records.map((row) => (
              <tr key={row.id}>
                <td>{row.time}</td>
                <td><span className="category-tag">{row.platform}</span></td>
                <td className="cell-keyword">{row.question}</td>
                <td>{row.mentioned ? '是' : '否'}</td>
                <td>{row.recommended ? '是' : '否'}</td>
                <td>{row.cited ? '是' : '否'}</td>
                <td>
                  <span className={`sentiment sentiment-${row.sentiment}`}>{SENTIMENT_LABEL[row.sentiment]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
