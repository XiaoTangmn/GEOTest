import type { DashboardFilter, DashboardResponse, DrilldownTarget, MetricKey } from '../types/m1'

interface DrilldownViewProps {
  target: DrilldownTarget
  dashboard: DashboardResponse
  filter: DashboardFilter
  onBack: () => void
}

const METRIC_LABEL: Record<MetricKey, string> = {
  mentionRate: '提及率',
  recommendRate: '推荐率',
  citationRate: '引用率',
  positiveRate: '正面情感率',
  geoScore: 'GEO 综合评分',
}

function rangeText(filter: DashboardFilter): string {
  if (filter.range === 'custom') return `${filter.startDate ?? '—'} 至 ${filter.endDate ?? '—'}`
  return { '7d': '近 7 天', '30d': '近 30 天', '90d': '近 90 天' }[filter.range]
}

export default function DrilldownView({ target, dashboard, filter, onBack }: DrilldownViewProps) {
  const scope = `${dashboard.scopeLabel} · ${rangeText(filter)}${dashboard.isAggregate ? ' · 汇总指标' : ' · 单项目指标'}`

  let title = '分析详情'
  if (target.type === 'metric') title = `${METRIC_LABEL[target.key]} · 分析详情`
  if (target.type === 'platform') title = `${target.name} · 平台分析`
  if (target.type === 'competitor') {
    title = `${dashboard.competitors.find((c) => c.id === target.id)?.name ?? '竞品'} · 竞品分析`
  }
  if (target.type === 'todo') title = '运营任务详情'
  if (target.type === 'alert') title = '预警详情'

  return (
    <div className="drilldown">
      <div className="page-intro">
        <div>
          <button type="button" className="link-btn back-btn" onClick={onBack}>← 返回工作台</button>
          <h1>{title}</h1>
          <p>已保留当前筛选条件：{scope}</p>
        </div>
        <span className="meta-chip">样本量 {dashboard.sampleSize.toLocaleString('zh-CN')}</span>
      </div>

      {target.type === 'metric' && (
        <>
          <div className="card">
            <div className="card-header">
              <div>
                <h3>指标概览</h3>
                <p className="card-sub">与工作台指标卡及品牌分析页面采用同一聚合口径</p>
              </div>
            </div>
            {(() => {
              const metric = dashboard.metrics.find((item) => item.key === target.key)
              if (!metric) return null
              return (
                <div className="drill-summary">
                  <div className="drill-big">{metric.value}<span>{metric.unit}</span></div>
                  <div className="drill-meta">
                    <div>样本量：<strong>{metric.sampleSize.toLocaleString('zh-CN')}</strong></div>
                    <div>环比变化：<strong>{metric.change > 0 ? '+' : ''}{metric.change}{metric.unit}</strong></div>
                    <div>口径说明：{metric.desc}</div>
                  </div>
                </div>
              )
            })()}
          </div>
          <div className="card table-card">
            <div className="card-header">
              <div><h3>按日明细</h3><p className="card-sub">{METRIC_LABEL[target.key]}随时间变化</p></div>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th>日期</th><th>{METRIC_LABEL[target.key]}</th><th>GEO 综合评分</th><th>样本量</th></tr></thead>
                <tbody>
                  {dashboard.trend.map((point) => (
                    <tr key={point.date}>
                      <td>{point.date}</td>
                      <td><strong>{point[target.key]}</strong>{target.key !== 'geoScore' ? '%' : ' 分'}</td>
                      <td>{point.geoScore} 分</td>
                      <td>{point.sampleSize}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {target.type === 'platform' && (
        <>
          <div className="card">
            <div className="card-header">
              <div>
                <h3>{target.name} 核心指标</h3>
                <p className="card-sub">当前筛选范围内的平台表现</p>
              </div>
            </div>
            {(() => {
              const stat = dashboard.platforms.find((item) => item.name === target.name)
              if (!stat) return null
              return (
                <div className="day-detail-grid drill-grid">
                  <span>提及率 <b>{stat.mentionRate}%</b></span>
                  <span>推荐率 <b>{stat.recommendRate}%</b></span>
                  <span>引用率 <b>{stat.citationRate}%</b></span>
                  <span>正面情感率 <b>{stat.positiveRate}%</b></span>
                  <span>GEO 评分 <b>{stat.geoScore} 分</b></span>
                  <span>样本量 <b>{stat.sampleSize.toLocaleString('zh-CN')}</b></span>
                </div>
              )
            })()}
          </div>
          <div className="card table-card">
            <div className="card-header">
              <div><h3>该平台最近监测记录</h3></div>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th>时间</th><th>监测问题</th><th>提及</th><th>推荐</th><th>引用</th></tr></thead>
                <tbody>
                  {dashboard.records.filter((row) => row.platform === target.name).map((row) => (
                    <tr key={row.id}>
                      <td>{row.time}</td>
                      <td className="cell-keyword">{row.question}</td>
                      <td>{row.mentioned ? '是' : '否'}</td>
                      <td>{row.recommended ? '是' : '否'}</td>
                      <td>{row.cited ? '是' : '否'}</td>
                    </tr>
                  ))}
                  {dashboard.records.filter((row) => row.platform === target.name).length === 0 && (
                    <tr><td colSpan={5} className="table-empty">该平台在当前周期暂无抽样记录</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {target.type === 'competitor' && (
        <div className="card table-card">
          <div className="card-header">
            <div><h3>本品牌与竞品指标对比</h3><p className="card-sub">同口径下的关键指标差异</p></div>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>品牌</th><th>提及率</th><th>推荐率</th><th>引用率</th><th>GEO 综合评分</th></tr></thead>
              <tbody>
                {dashboard.competitors.map((row) => (
                  <tr key={row.id} className={row.id === target.id ? 'row-self' : ''}>
                    <td className="cell-keyword">{row.name}{row.isSelf && <span className="self-tag">本品牌</span>}</td>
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
      )}

      {target.type === 'todo' && (() => {
        const todo = dashboard.todos.find((item) => item.id === target.id)
        if (!todo) return null
        return (
          <div className="card detail-card">
            <div className="card-header">
              <div><h3>{todo.title}</h3><p className="card-sub">{todo.category} · {todo.dueDate} · 状态：待处理</p></div>
              <span className={`priority-badge priority-${todo.priority}`}>
                {todo.priority === 'high' ? '高优先级' : todo.priority === 'medium' ? '中优先级' : '低优先级'}
              </span>
            </div>
            <p className="detail-text">{todo.desc}</p>
            <div className="detail-actions">
              <button type="button" className="btn btn-primary" onClick={onBack}>返回工作台并处理</button>
            </div>
          </div>
        )
      })()}

      {target.type === 'alert' && (() => {
        const alert = dashboard.alerts.find((item) => item.id === target.id)
        if (!alert) return null
        return (
          <div className="card detail-card">
            <div className="card-header">
              <div><h3>{alert.title}</h3><p className="card-sub">{alert.platform ? `${alert.platform} · ` : ''}{alert.time}</p></div>
              <span className={`level-badge level-${alert.level}`}>{alert.level === 'critical' ? '严重' : alert.level === 'warning' ? '警告' : '提示'}</span>
            </div>
            <p className="detail-text">{alert.desc}</p>
            <div className="detail-actions">
              <button type="button" className="btn btn-primary" onClick={onBack}>返回工作台排查</button>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
