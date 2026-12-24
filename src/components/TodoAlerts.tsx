import type { AlertItem, TodoItem } from '../types/m1'

interface TodoAlertsProps {
  todos: TodoItem[]
  alerts: AlertItem[]
  onOpenTodo: (todo: TodoItem) => void
  onOpenAlert: (alert: AlertItem) => void
}

const PRIORITY_LABEL: Record<TodoItem['priority'], string> = {
  high: '高优先级',
  medium: '中优先级',
  low: '低优先级',
}

export default function TodoAlerts({ todos, alerts, onOpenTodo, onOpenAlert }: TodoAlertsProps) {
  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <div>
            <h3>待办任务</h3>
            <p className="card-sub">点击进入任务详情</p>
          </div>
          <span className="count-pill">{todos.filter((t) => t.status === 'pending').length} 项待处理</span>
        </div>
        <div className="todo-list">
          {todos.map((todo) => (
            <button type="button" key={todo.id} className="todo-row" onClick={() => onOpenTodo(todo)}>
              <span className={`priority-dot priority-${todo.priority}`} />
              <span className="todo-main">
                <span className="todo-title">{todo.title}</span>
                <span className="todo-meta">{todo.category} · {PRIORITY_LABEL[todo.priority]} · {todo.dueDate}</span>
              </span>
              <span className="row-arrow">›</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3>最新预警</h3>
            <p className="card-sub">点击进入预警详情</p>
          </div>
          <span className="count-pill">{alerts.filter((a) => a.status === 'unread').length} 条未读</span>
        </div>
        <div className="todo-list">
          {alerts.map((alert) => (
            <button type="button" key={alert.id} className="todo-row" onClick={() => onOpenAlert(alert)}>
              <span className={`level-dot level-${alert.level}`} />
              <span className="todo-main">
                <span className="todo-title">{alert.title}</span>
                <span className="todo-meta">
                  {alert.platform ? `${alert.platform} · ` : ''}{alert.time}
                  {alert.status === 'unread' && <span className="unread-tag">未读</span>}
                </span>
              </span>
              <span className="row-arrow">›</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
