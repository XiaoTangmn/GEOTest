import { useCallback, useEffect, useState } from 'react'
import { authApi } from './api/auth'
import { geoApi } from './api/geo'
import CompetitorRanking from './components/CompetitorRanking'
import DashboardMetrics from './components/DashboardMetrics'
import DrilldownView from './components/DrilldownView'
import EmptyState from './components/EmptyState'
import FilterBar from './components/FilterBar'
import LoginPage from './components/LoginPage'
import MonitorRecords from './components/MonitorRecords'
import PlatformDistribution from './components/PlatformDistribution'
import TodoAlerts from './components/TodoAlerts'
import VisibilityTrend from './components/VisibilityTrend'
import WorkspaceHeader from './components/WorkspaceHeader'
import type {
  AlertItem,
  DashboardFilter,
  DashboardResponse,
  DrilldownTarget,
  LoginResponse,
  TodoItem,
} from './types/m1'

const DEFAULT_FILTER: DashboardFilter = {
  customerId: 'all',
  projectId: 'all',
  brandId: 'all',
  range: '30d',
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export default function App() {
  const [session, setSession] = useState<LoginResponse | null>(null)
  const [booting, setBooting] = useState(true)
  const [filter, setFilter] = useState<DashboardFilter>(DEFAULT_FILTER)
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null)
  const [drilldown, setDrilldown] = useState<DrilldownTarget | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    authApi.me()
      .then((data) => setSession(data))
      .catch(() => setSession(null))
      .finally(() => setBooting(false))
  }, [])

  useEffect(() => {
    if (!session) return
    let cancelled = false
    setLoading(true)
    setError('')
    geoApi.getDashboard(filter)
      .then((data) => { if (!cancelled) setDashboard(data) })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : '数据加载失败')
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [session, filter, refreshKey])

  const handleFilterChange = useCallback((patch: Partial<DashboardFilter>) => {
    setDrilldown(null)
    setFilter((prev) => {
      const next = { ...prev, ...patch }
      if (patch.range === 'custom' && (!next.startDate || !next.endDate)) {
        const end = new Date()
        const start = new Date()
        start.setDate(start.getDate() - 6)
        next.startDate = next.startDate ?? dateKey(start)
        next.endDate = next.endDate ?? dateKey(end)
      }
      return next
    })
  }, [])

  const handleLogout = async () => {
    await authApi.logout().catch(() => undefined)
    setSession(null)
    setDashboard(null)
    setDrilldown(null)
    setFilter(DEFAULT_FILTER)
  }

  if (booting) return <div className="loading-state full-screen">正在初始化工作台...</div>
  if (!session) return <LoginPage onSuccess={(data) => setSession(data)} />

  const openTodo = (todo: TodoItem) => setDrilldown({ type: 'todo', id: todo.id })
  const openAlert = (alert: AlertItem) => setDrilldown({ type: 'alert', id: alert.id })

  return (
    <div className="app-shell">
      <div className="app-main">
        <WorkspaceHeader
          session={session}
          filter={filter}
          alerts={dashboard?.alerts ?? []}
          todos={dashboard?.todos ?? []}
          onFilterChange={handleFilterChange}
          onOpenAlert={openAlert}
          onOpenTodo={openTodo}
          onLogout={() => void handleLogout()}
        />

        <main className="content">
          {error && (
            <div className="alert">
              <span>数据请求失败：{error}</span>
              <button type="button" className="link-btn" onClick={() => setRefreshKey((k) => k + 1)}>重试</button>
            </div>
          )}

          {dashboard && (
            <FilterBar
              filter={filter}
              isAggregate={dashboard.isAggregate}
              scopeLabel={dashboard.scopeLabel}
              sampleSize={dashboard.sampleSize}
              updatedAt={dashboard.updatedAt}
              onFilterChange={handleFilterChange}
            />
          )}

          {loading && !dashboard ? (
            <div className="loading-state">正在加载工作台数据...</div>
          ) : dashboard ? (
            drilldown ? (
              <DrilldownView
                target={drilldown}
                dashboard={dashboard}
                filter={filter}
                onBack={() => setDrilldown(null)}
              />
            ) : dashboard.hasData ? (
              <>
                <DashboardMetrics
                  metrics={dashboard.metrics}
                  onSelect={(key) => setDrilldown({ type: 'metric', key })}
                />
                <div className="grid-2">
                  <VisibilityTrend data={dashboard.trend} />
                  <PlatformDistribution
                    platforms={dashboard.platforms}
                    onSelect={(name) => setDrilldown({ type: 'platform', name })}
                  />
                </div>
                <CompetitorRanking
                  competitors={dashboard.competitors}
                  onSelect={(id) => setDrilldown({ type: 'competitor', id })}
                />
                <TodoAlerts
                  todos={dashboard.todos}
                  alerts={dashboard.alerts}
                  onOpenTodo={openTodo}
                  onOpenAlert={openAlert}
                />
                <MonitorRecords records={dashboard.records} />
              </>
            ) : (
              <EmptyState
                scopeLabel={dashboard.scopeLabel}
                projects={session.projects}
                brands={session.brands}
                defaultProjectId={filter.projectId}
                onCreated={() => setRefreshKey((k) => k + 1)}
              />
            )
          ) : null}
        </main>
      </div>
    </div>
  )
}
