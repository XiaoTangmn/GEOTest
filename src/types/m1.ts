import type { DateRange, EngineName } from './geo'

export type PlatformName = EngineName
export type MetricKey = 'mentionRate' | 'recommendRate' | 'citationRate' | 'positiveRate' | 'geoScore'

export interface LoginPayload {
  account: string
  password: string
}

export interface UserInfo {
  id: string
  name: string
  account: string
  role: string
  tenantId: string
  tenantName: string
}

export interface Customer {
  id: string
  name: string
}

export interface Project {
  id: string
  customerId: string
  name: string
  hasData: boolean
}

export interface Brand {
  id: string
  projectId: string
  name: string
}

export interface LoginLog {
  id: string
  time: string
  ip: string
  device: string
  result: 'success' | 'failed'
  reason?: string
}

export interface LoginResponse {
  token: string
  user: UserInfo
  customers: Customer[]
  projects: Project[]
  brands: Brand[]
  logs: LoginLog[]
}

export interface DashboardFilter {
  customerId: string
  projectId: string
  brandId: string
  range: DateRange
  startDate?: string
  endDate?: string
}

export interface DashboardMetric {
  key: MetricKey
  label: string
  value: number
  unit: string
  change: number
  sampleSize: number
  desc: string
}

export interface TrendPoint {
  date: string
  mentionRate: number
  recommendRate: number
  citationRate: number
  positiveRate: number
  geoScore: number
  sampleSize: number
}

export interface PlatformStat {
  name: PlatformName
  mentionRate: number
  recommendRate: number
  citationRate: number
  positiveRate: number
  geoScore: number
  sampleSize: number
}

export interface CompetitorRow {
  id: string
  name: string
  mentionRate: number
  recommendRate: number
  citationRate: number
  geoScore: number
  delta: number
  isSelf: boolean
}

export interface MonitorRecord {
  id: string
  time: string
  platform: PlatformName
  brand: string
  question: string
  mentioned: boolean
  recommended: boolean
  cited: boolean
  sentiment: 'positive' | 'neutral' | 'negative'
}

export interface TodoItem {
  id: string
  title: string
  priority: 'high' | 'medium' | 'low'
  dueDate: string
  status: 'pending' | 'done'
  category: string
  desc: string
}

export interface AlertItem {
  id: string
  level: 'critical' | 'warning' | 'info'
  title: string
  desc: string
  time: string
  platform?: PlatformName
  status: 'unread' | 'read'
}

export interface DashboardResponse {
  metrics: DashboardMetric[]
  trend: TrendPoint[]
  platforms: PlatformStat[]
  competitors: CompetitorRow[]
  records: MonitorRecord[]
  todos: TodoItem[]
  alerts: AlertItem[]
  sampleSize: number
  updatedAt: string
  isAggregate: boolean
  scopeLabel: string
  hasData: boolean
  monitorTaskCreated: boolean
}

export interface CreateMonitorTaskPayload {
  projectId: string
  brandId: string
  name: string
  platforms: PlatformName[]
  frequency: string
}

export interface CreateMonitorTaskResponse {
  success: boolean
  id: string
  message: string
}

export type DrilldownTarget =
  | { type: 'metric'; key: MetricKey }
  | { type: 'platform'; name: PlatformName }
  | { type: 'competitor'; id: string }
  | { type: 'todo'; id: string }
  | { type: 'alert'; id: string }
