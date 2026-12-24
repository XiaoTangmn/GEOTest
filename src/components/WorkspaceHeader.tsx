import { useState } from 'react'
import type { AlertItem, DashboardFilter, LoginResponse, TodoItem } from '../types/m1'

interface WorkspaceHeaderProps {
  session: LoginResponse
  filter: DashboardFilter
  alerts: AlertItem[]
  todos: TodoItem[]
  onFilterChange: (patch: Partial<DashboardFilter>) => void
  onOpenAlert: (alert: AlertItem) => void
  onOpenTodo: (todo: TodoItem) => void
  onLogout: () => void
}

export default function WorkspaceHeader({
  session,
  filter,
  alerts,
  todos,
  onFilterChange,
  onOpenAlert,
  onOpenTodo,
  onLogout,
}: WorkspaceHeaderProps) {
  const [panel, setPanel] = useState<'none' | 'messages' | 'user'>('none')

  const customers = session.customers
  const projects = session.projects.filter(
    (project) => filter.customerId === 'all' || project.customerId === filter.customerId,
  )
  const brands = session.brands.filter(
    (brand) => filter.projectId === 'all' || brand.projectId === filter.projectId,
  )

  const unreadAlerts = alerts.filter((item) => item.status === 'unread')
  const pendingTodos = todos.filter((item) => item.status === 'pending')
  const messageCount = unreadAlerts.length + pendingTodos.length

  return (
    <header className="topbar workspace-header">
      <div className="header-scope">
        <div className="brand-inline">
          <div className="brand-mark brand-mark-sm">GEO</div>
          <strong>GeoStudio</strong>
        </div>
        <span className="header-divider" />
        <select
          className="select select-compact"
          aria-label="当前客户"
          value={filter.customerId}
          onChange={(e) => onFilterChange({ customerId: e.target.value, projectId: 'all', brandId: 'all' })}
        >
          <option value="all">全部客户</option>
          {customers.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
        <select
          className="select select-compact"
          aria-label="当前项目"
          value={filter.projectId}
          onChange={(e) => onFilterChange({ projectId: e.target.value, brandId: 'all' })}
        >
          <option value="all">全部项目</option>
          {projects.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
        <select
          className="select select-compact"
          aria-label="当前品牌"
          value={filter.brandId}
          onChange={(e) => onFilterChange({ brandId: e.target.value })}
        >
          <option value="all">全部品牌</option>
          {brands.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
      </div>

      <div className="topbar-actions">
        <div className="popover-wrap">
          <button
            type="button"
            className={`btn btn-ghost btn-icon ${panel === 'messages' ? 'is-open' : ''}`}
            onClick={() => setPanel(panel === 'messages' ? 'none' : 'messages')}
          >
            消息
            {messageCount > 0 && <span className="badge-count">{messageCount}</span>}
          </button>
          {panel === 'messages' && (
            <div className="popover popover-messages">
              <div className="popover-title">待办与预警</div>
              {unreadAlerts.map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  className="popover-row"
                  onClick={() => { onOpenAlert(alert); setPanel('none') }}
                >
                  <span className={`level-dot level-${alert.level}`} />
                  <span className="popover-row-text">{alert.title}</span>
                </button>
              ))}
              {pendingTodos.slice(0, 3).map((todo) => (
                <button
                  key={todo.id}
                  type="button"
                  className="popover-row"
                  onClick={() => { onOpenTodo(todo); setPanel('none') }}
                >
                  <span className="level-dot level-info" />
                  <span className="popover-row-text">{todo.title}</span>
                </button>
              ))}
              {messageCount === 0 && <div className="popover-empty">暂无待处理消息</div>}
            </div>
          )}
        </div>

        <div className="popover-wrap">
          <button
            type="button"
            className={`user-trigger ${panel === 'user' ? 'is-open' : ''}`}
            onClick={() => setPanel(panel === 'user' ? 'none' : 'user')}
          >
            <span className="avatar">{session.user.name.slice(0, 1)}</span>
            <span className="user-name">{session.user.name}</span>
          </button>
          {panel === 'user' && (
            <div className="popover popover-user">
              <div className="user-meta">
                <strong>{session.user.name}</strong>
                <span>{session.user.role} · {session.user.tenantName}</span>
                <span className="tenant-tag">租户：{session.user.tenantName}（{session.user.account}）</span>
              </div>
              <div className="popover-title">登录日志（最近 5 条）</div>
              <div className="log-list">
                {session.logs.slice(0, 5).map((log) => (
                  <div className="log-row" key={log.id}>
                    <div className="log-row-head">
                      <span className={`log-result ${log.result}`}>{log.result === 'success' ? '成功' : '失败'}</span>
                      <span>{log.time}</span>
                    </div>
                    <div className="log-detail">网络地址 {log.ip} · {log.device}</div>
                    {log.reason && <div className="log-reason">{log.reason}</div>}
                  </div>
                ))}
              </div>
              <button type="button" className="btn btn-ghost logout-btn" onClick={onLogout}>退出登录</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
