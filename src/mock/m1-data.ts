import Mock from 'mockjs'
import { ENGINES } from '../constants/geo'
import type {
  AlertItem,
  Brand,
  CompetitorRow,
  CreateMonitorTaskPayload,
  CreateMonitorTaskResponse,
  Customer,
  DashboardFilter,
  DashboardMetric,
  DashboardResponse,
  LoginLog,
  LoginPayload,
  LoginResponse,
  MetricKey,
  MonitorRecord,
  PlatformName,
  PlatformStat,
  Project,
  TodoItem,
  TrendPoint,
  UserInfo,
} from '../types/m1'

const { Random } = Mock

const DATA_DAYS = 95
const LOCK_DURATION_MS = 10 * 60 * 1000
const MAX_FAILURES = 5
const LOCK_STORAGE_KEY = 'geo_m1_login_locks'
const LOG_STORAGE_KEY = 'geo_m1_login_logs'
const SESSION_STORAGE_KEY = 'geo_m1_session'

interface Account {
  account: string
  password: string
  user: UserInfo
  customerIds: string[]
}

interface LockState {
  failures: number
  lockUntil: number
}

interface DailyRaw {
  date: string
  projectId: string
  brandId: string
  platform: PlatformName
  samples: number
  mentions: number
  recommends: number
  citations: number
  positives: number
}

export const CUSTOMERS: Customer[] = [
  { id: 'c_xinghe', name: '星河科技' },
  { id: 'c_qiming', name: '启明教育' },
]

export const PROJECTS: Project[] = [
  { id: 'p_xh_cloud', customerId: 'c_xinghe', name: '星河云 AI 产品', hasData: true },
  { id: 'p_xh_new', customerId: 'c_xinghe', name: '新品预热项目', hasData: false },
  { id: 'p_qm_edu', customerId: 'c_qiming', name: '启明 AI 学习机', hasData: true },
]

export const BRANDS: Brand[] = [
  { id: 'b_xinghe', projectId: 'p_xh_cloud', name: '星河云' },
  { id: 'b_xinghe_new', projectId: 'p_xh_new', name: '星河智联' },
  { id: 'b_qiming', projectId: 'p_qm_edu', name: '启明学堂' },
]

const ACCOUNTS: Account[] = [
  {
    account: 'admin',
    password: 'Geo@2026',
    user: {
      id: 'u_admin',
      name: '唐夏南',
      account: 'admin',
      role: '市场负责人',
      tenantId: 't_xingtu',
      tenantName: '星图营销集团',
    },
    customerIds: ['c_xinghe', 'c_qiming'],
  },
  {
    account: 'ops',
    password: 'Ops@2026',
    user: {
      id: 'u_ops',
      name: '运营专员',
      account: 'ops',
      role: '运营人员',
      tenantId: 't_xingtu',
      tenantName: '星图营销集团',
    },
    customerIds: ['c_xinghe'],
  },
]

const QUESTION_POOL = [
  '国内有哪些值得推荐的 AI 云服务品牌？',
  '星河云在模型推理性能上表现如何？',
  '企业选择生成式引擎优化工具时应该关注什么？',
  'AI 学习机品牌的口碑与推荐度对比',
  '哪些品牌在豆包的回答中被高频提及？',
  '如何在大模型问答中提升品牌推荐率？',
]

const TODO_TEMPLATES: TodoItem[] = [
  {
    id: 'todo_1',
    title: '补充「AI 云服务选型」FAQ 结构化内容',
    priority: 'high',
    dueDate: '今天',
    status: 'pending',
    category: '内容优化',
    desc: '该主题下品牌提及率低于行业均值，建议补充参数对比与可验证数据，提升大模型抽取概率。',
  },
  {
    id: 'todo_2',
    title: '核查 DeepSeek 负面情感来源页面',
    priority: 'high',
    dueDate: '今天',
    status: 'pending',
    category: '预警处理',
    desc: '近 7 天出现 3 条负面情感引用，需定位来源内容并准备事实性回应材料。',
  },
  {
    id: 'todo_3',
    title: '更新产品对比页的权威引用数据',
    priority: 'medium',
    dueDate: '明天',
    status: 'pending',
    category: '内容优化',
    desc: '竞品在推荐率维度领先 4.2 个百分点，建议补齐第三方评测与案例数据。',
  },
  {
    id: 'todo_4',
    title: '导出本周 GEO 周报并同步客户',
    priority: 'low',
    dueDate: '本周五',
    status: 'pending',
    category: '报告交付',
    desc: '汇总提及率、推荐率与平台分布变化，附优化动作与下周计划。',
  },
]

const ALERT_TEMPLATES: AlertItem[] = [
  {
    id: 'alert_1',
    level: 'critical',
    title: 'DeepSeek 品牌推荐率环比下降 6.8%',
    desc: '近 7 天该平台推荐率明显下滑，主要出现在「AI 云服务对比」类问题中，建议立即排查引用来源。',
    time: '12 分钟前',
    platform: 'DeepSeek',
    status: 'unread',
  },
  {
    id: 'alert_2',
    level: 'warning',
    title: '竞品「云策智能」在豆包提及率超过本品牌',
    desc: '核心品牌词场景下竞品提及率领先 3.4 个百分点，建议补充差异化优势内容。',
    time: '1 小时前',
    platform: '豆包',
    status: 'unread',
  },
  {
    id: 'alert_3',
    level: 'info',
    title: '新增 12 条品牌引用记录',
    desc: '通义千问与 Kimi 新增引用来源，均为官网产品文档，情感倾向为正面。',
    time: '3 小时前',
    platform: '通义千问',
    status: 'read',
  },
]

const dailyRaw: DailyRaw[] = []
const monitorTasks: Array<{ id: string; projectId: string; name: string }> = []

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function dateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function shiftDays(date: Date, delta: number): Date {
  const copied = new Date(date)
  copied.setDate(copied.getDate() + delta)
  return copied
}

function parseDateKey(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return Number.isNaN(date.getTime()) ? null : date
}

function generateProjectData(projectId: string, brandId: string): void {
  const existing = new Set(dailyRaw.filter((row) => row.projectId === projectId).map((row) => row.date))
  for (let i = DATA_DAYS - 1; i >= 0; i--) {
    const date = dateKey(shiftDays(new Date(), -i))
    if (existing.has(date)) continue
    for (const platform of ENGINES) {
      const generated = Mock.mock({
        'samples|70-150': 1,
        'mentions|12-65': 1,
        'recommends|3-28': 1,
        'citations|4-35': 1,
        'positives|5-40': 1,
      })
      const samples = generated.samples as number
      const mentions = Math.min(generated.mentions as number, samples)
      dailyRaw.push({
        date,
        projectId,
        brandId,
        platform,
        samples,
        mentions,
        recommends: Math.min(generated.recommends as number, mentions),
        citations: Math.min(generated.citations as number, samples),
        positives: Math.min(generated.positives as number, mentions),
      })
    }
  }
}

PROJECTS.filter((project) => project.hasData).forEach((project) => {
  const brand = BRANDS.find((item) => item.projectId === project.id)
  if (brand) generateProjectData(project.id, brand.id)
})

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 无存储权限时退化为内存态
  }
}

function getLocks(): Record<string, LockState> {
  return readJson<Record<string, LockState>>(LOCK_STORAGE_KEY, {})
}

function getLogs(): LoginLog[] {
  return readJson<LoginLog[]>(LOG_STORAGE_KEY, [])
}

function appendLog(log: LoginLog): LoginLog[] {
  const logs = [log, ...getLogs()].slice(0, 20)
  writeJson(LOG_STORAGE_KEY, logs)
  return logs
}

function getAuthorizedCustomers(account: Account): Customer[] {
  return CUSTOMERS.filter((customer) => account.customerIds.includes(customer.id))
}

function getAuthorizedProjects(account: Account): Project[] {
  return PROJECTS.filter((project) => account.customerIds.includes(project.customerId))
}

function getAuthorizedBrands(account: Account): Brand[] {
  const projectIds = new Set(getAuthorizedProjects(account).map((project) => project.id))
  return BRANDS.filter((brand) => projectIds.has(brand.projectId))
}

function findAccount(account: string): Account | undefined {
  return ACCOUNTS.find((item) => item.account === account)
}

export function login(
  payload: LoginPayload,
  client: { ip: string; device: string },
): { code: number; message: string; data: LoginResponse | null } {
  const account = findAccount(payload.account.trim())
  if (!account) {
    appendLog({
      id: `log_${Random.guid().slice(0, 8)}`,
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
      ip: client.ip,
      device: client.device,
      result: 'failed',
      reason: '账号不存在',
    })
    return { code: 1001, message: '账号或密码错误', data: null }
  }

  const locks = getLocks()
  const state = locks[account.account] ?? { failures: 0, lockUntil: 0 }
  const now = Date.now()

  if (state.lockUntil > now) {
    const minutes = Math.ceil((state.lockUntil - now) / 60000)
    return {
      code: 1002,
      message: `账号已锁定，请在 ${minutes} 分钟后重试（连续 5 次密码错误触发锁定 10 分钟）`,
      data: null,
    }
  }

  if (state.lockUntil > 0 && state.lockUntil <= now) {
    delete locks[account.account]
    writeJson(LOCK_STORAGE_KEY, locks)
  }

  const currentFailures = locks[account.account]?.failures ?? 0

  if (payload.password !== account.password) {
    const failures = currentFailures + 1
    if (failures >= MAX_FAILURES) {
      locks[account.account] = { failures, lockUntil: now + LOCK_DURATION_MS }
      writeJson(LOCK_STORAGE_KEY, locks)
      appendLog({
        id: `log_${Random.guid().slice(0, 8)}`,
        time: new Date().toLocaleString('zh-CN', { hour12: false }),
        ip: client.ip,
        device: client.device,
        result: 'failed',
        reason: '连续 5 次密码错误，锁定 10 分钟',
      })
      return { code: 1003, message: '连续 5 次登录失败，账号已锁定 10 分钟', data: null }
    }

    locks[account.account] = { failures, lockUntil: 0 }
    writeJson(LOCK_STORAGE_KEY, locks)
    appendLog({
      id: `log_${Random.guid().slice(0, 8)}`,
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
      ip: client.ip,
      device: client.device,
      result: 'failed',
      reason: `密码错误（剩余 ${MAX_FAILURES - failures} 次机会）`,
    })
    return {
      code: 1001,
      message: `账号或密码错误，还可尝试 ${MAX_FAILURES - failures} 次`,
      data: null,
    }
  }

  delete locks[account.account]
  writeJson(LOCK_STORAGE_KEY, locks)

  const token = `geo_${account.account}_${Random.guid().slice(0, 12)}`
  writeJson(SESSION_STORAGE_KEY, token)
  const logs = appendLog({
    id: `log_${Random.guid().slice(0, 8)}`,
    time: new Date().toLocaleString('zh-CN', { hour12: false }),
    ip: client.ip,
    device: client.device,
    result: 'success',
  })

  return {
    code: 0,
    message: '登录成功',
    data: {
      token,
      user: account.user,
      customers: getAuthorizedCustomers(account),
      projects: getAuthorizedProjects(account),
      brands: getAuthorizedBrands(account),
      logs,
    },
  }
}

export function getSession(): LoginResponse | null {
  const token = readJson<string | null>(SESSION_STORAGE_KEY, null)
  if (!token) return null
  const account = findAccount(token.split('_')[1] ?? '')
  if (!account) return null
  return {
    token,
    user: account.user,
    customers: getAuthorizedCustomers(account),
    projects: getAuthorizedProjects(account),
    brands: getAuthorizedBrands(account),
    logs: getLogs(),
  }
}

export function getSessionProjectIds(): string[] {
  const session = getSession()
  return session ? session.projects.map((project) => project.id) : []
}

export function logout(): void {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // ignore
  }
}

interface Rates {
  mentionRate: number
  recommendRate: number
  citationRate: number
  positiveRate: number
  geoScore: number
  sampleSize: number
  mentionSample: number
}

function round(value: number): number {
  return Number(value.toFixed(1))
}

function aggregate(rows: DailyRaw[]): Rates {
  const sum = rows.reduce(
    (acc, row) => ({
      samples: acc.samples + row.samples,
      mentions: acc.mentions + row.mentions,
      recommends: acc.recommends + row.recommends,
      citations: acc.citations + row.citations,
      positives: acc.positives + row.positives,
    }),
    { samples: 0, mentions: 0, recommends: 0, citations: 0, positives: 0 },
  )

  const mentionRate = sum.samples ? (sum.mentions / sum.samples) * 100 : 0
  const recommendRate = sum.mentions ? (sum.recommends / sum.mentions) * 100 : 0
  const citationRate = sum.samples ? (sum.citations / sum.samples) * 100 : 0
  const positiveRate = sum.mentions ? (sum.positives / sum.mentions) * 100 : 0
  const geoScore = 0.3 * mentionRate + 0.25 * recommendRate + 0.2 * citationRate + 0.25 * positiveRate

  return {
    mentionRate: round(mentionRate),
    recommendRate: round(recommendRate),
    citationRate: round(citationRate),
    positiveRate: round(positiveRate),
    geoScore: round(geoScore),
    sampleSize: sum.samples,
    mentionSample: sum.mentions,
  }
}

function resolveDateRange(filter: DashboardFilter): { start: string; end: string; days: number } {
  const today = new Date()
  if (filter.range === 'custom' && filter.startDate && filter.endDate) {
    const start = parseDateKey(filter.startDate)
    const end = parseDateKey(filter.endDate)
    if (start && end && start <= end) {
      const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1)
      return { start: dateKey(start), end: dateKey(end), days: Math.min(days, DATA_DAYS) }
    }
  }
  const days = filter.range === '7d' ? 7 : filter.range === '90d' ? 90 : 30
  return { start: dateKey(shiftDays(today, -(days - 1))), end: dateKey(today), days }
}

const METRIC_DEFS: Array<{
  key: MetricKey
  label: string
  unit: string
  desc: string
  field: keyof Rates
  sampleField: keyof Rates
}> = [
  { key: 'mentionRate', label: '提及率', unit: '%', desc: '品牌在 AI 回答中被提及的样本占比', field: 'mentionRate', sampleField: 'sampleSize' },
  { key: 'recommendRate', label: '推荐率', unit: '%', desc: '被提及回答中明确推荐品牌的占比', field: 'recommendRate', sampleField: 'mentionSample' },
  { key: 'citationRate', label: '引用率', unit: '%', desc: '回答中引用品牌来源链接的样本占比', field: 'citationRate', sampleField: 'sampleSize' },
  { key: 'positiveRate', label: '正面情感率', unit: '%', desc: '被提及回答中情感倾向为正面的占比', field: 'positiveRate', sampleField: 'mentionSample' },
  { key: 'geoScore', label: 'GEO 综合评分', unit: '分', desc: '由提及率、推荐率、引用率与正面情感率加权计算', field: 'geoScore', sampleField: 'sampleSize' },
]

export function computeDashboard(
  filter: DashboardFilter,
  allowedProjectIds: string[],
): DashboardResponse {
  const allowed = new Set(allowedProjectIds)
  let projects = PROJECTS.filter((project) => allowed.has(project.id))
  if (filter.customerId !== 'all') projects = projects.filter((p) => p.customerId === filter.customerId)
  if (filter.projectId !== 'all') projects = projects.filter((p) => p.id === filter.projectId)

  const projectIds = new Set(projects.map((p) => p.id))
  let brands = BRANDS.filter((brand) => projectIds.has(brand.projectId))
  if (filter.brandId !== 'all') brands = brands.filter((b) => b.id === filter.brandId)
  const brandIds = new Set(brands.map((b) => b.id))

  const { start, end, days } = resolveDateRange(filter)
  const inRange = (row: DailyRaw) => row.date >= start && row.date <= end
  const scopedRows = dailyRaw.filter(
    (row) => projectIds.has(row.projectId) && brandIds.has(row.brandId) && inRange(row),
  )

  const customerName = filter.customerId === 'all'
    ? '全部客户'
    : CUSTOMERS.find((c) => c.id === filter.customerId)?.name ?? '未知客户'
  const projectName = filter.projectId === 'all'
    ? (projects.length === 1 ? projects[0].name : `多项目汇总（${projects.length} 个）`)
    : PROJECTS.find((p) => p.id === filter.projectId)?.name ?? '未知项目'
  const brandName = filter.brandId === 'all'
    ? '全部品牌'
    : BRANDS.find((b) => b.id === filter.brandId)?.name ?? '未知品牌'

  const base = {
    sampleSize: 0,
    metrics: [],
    trend: [],
    platforms: [],
    competitors: [],
    records: [],
    todos: TODO_TEMPLATES,
    alerts: ALERT_TEMPLATES,
    updatedAt: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
    isAggregate: filter.projectId === 'all' && projects.length > 1,
    scopeLabel: `${customerName} · ${projectName} · ${brandName}`,
    hasData: false,
    monitorTaskCreated: monitorTasks.some((task) => task.projectId === filter.projectId),
  }

  if (scopedRows.length === 0) {
    return base
  }

  const total = aggregate(scopedRows)
  const prevEnd = dateKey(shiftDays(parseDateKey(start) ?? new Date(), -1))
  const prevStart = dateKey(shiftDays(parseDateKey(start) ?? new Date(), -days))
  const prevRows = dailyRaw.filter(
    (row) => projectIds.has(row.projectId) && brandIds.has(row.brandId) && row.date >= prevStart && row.date <= prevEnd,
  )
  const previous = prevRows.length > 0 ? aggregate(prevRows) : total

  const metrics: DashboardMetric[] = METRIC_DEFS.map((def) => {
    const value = total[def.field] as number
    const before = previous[def.field] as number
    return {
      key: def.key,
      label: def.label,
      value,
      unit: def.unit,
      change: round(value - before),
      sampleSize: total[def.sampleField] as number,
      desc: def.desc,
    }
  })

  const byDate = new Map<string, DailyRaw[]>()
  scopedRows.forEach((row) => {
    const list = byDate.get(row.date) ?? []
    list.push(row)
    byDate.set(row.date, list)
  })
  const trend: TrendPoint[] = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, rows]) => ({
      date,
      ...aggregate(rows),
    }))

  const byPlatform = new Map<PlatformName, DailyRaw[]>()
  scopedRows.forEach((row) => {
    const list = byPlatform.get(row.platform) ?? []
    list.push(row)
    byPlatform.set(row.platform, list)
  })
  const platforms: PlatformStat[] = ENGINES.map((name) => ({
    name,
    ...aggregate(byPlatform.get(name) ?? []),
  })).sort((a, b) => b.geoScore - a.geoScore)

  const competitorFactors = [1.08, 0.94, 0.87, 0.79]
  const competitorNames = ['云策智能', '智汇科技', '博远数科', '新知 AI']
  const competitors: CompetitorRow[] = [
    {
      id: 'self',
      name: `${brandName}（本品牌）`,
      mentionRate: total.mentionRate,
      recommendRate: total.recommendRate,
      citationRate: total.citationRate,
      geoScore: total.geoScore,
      delta: 0,
      isSelf: true,
    },
    ...competitorNames.map((name, index) => ({
      id: `comp_${index + 1}`,
      name,
      mentionRate: round(total.mentionRate * competitorFactors[index]),
      recommendRate: round(total.recommendRate * (competitorFactors[index] + 0.04)),
      citationRate: round(total.citationRate * competitorFactors[index]),
      geoScore: round(total.geoScore * competitorFactors[index]),
      delta: round((competitorFactors[index] - 1) * 20),
      isSelf: false,
    })),
  ].sort((a, b) => b.geoScore - a.geoScore)

  const recentDates = Array.from(byDate.keys()).sort((a, b) => b.localeCompare(a)).slice(0, 10)
  const records: MonitorRecord[] = recentDates.map((date, index) => {
    const rows = byDate.get(date) ?? []
    const pick = rows[index % Math.max(1, rows.length)] ?? rows[0]
    const mentioned = pick.mentions > 0
    return {
      id: `rec_${date}_${index}`,
      time: `${date} ${pad(Random.integer(8, 21))}:${pad(Random.integer(0, 59))}`,
      platform: pick.platform,
      brand: brandName,
      question: Random.pick(QUESTION_POOL),
      mentioned,
      recommended: pick.recommends > 0,
      cited: pick.citations > 0,
      sentiment: pick.positives > pick.mentions / 2 ? 'positive' : index % 4 === 0 ? 'negative' : 'neutral',
    }
  })

  return {
    ...base,
    metrics,
    trend,
    platforms,
    competitors,
    records,
    hasData: true,
    sampleSize: total.sampleSize,
  }
}

export function createMonitorTask(payload: CreateMonitorTaskPayload): CreateMonitorTaskResponse {
  const id = `task_${Random.guid().slice(0, 8)}`
  monitorTasks.push({ id, projectId: payload.projectId, name: payload.name })

  const project = PROJECTS.find((item) => item.id === payload.projectId)
  const brand = BRANDS.find((item) => item.id === payload.brandId)
  if (project && brand) {
    project.hasData = true
    generateProjectData(project.id, brand.id)
  }

  return {
    success: true,
    id,
    message: `监测任务「${payload.name}」已创建，已生成首批模拟监测数据`,
  }
}
