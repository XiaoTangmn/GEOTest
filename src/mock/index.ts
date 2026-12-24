import Mock from 'mockjs'
import {
  analyzeEngine,
  createKeyword,
  getCitations,
  getKeywords,
  getOverview,
} from './data'
import { ENGINES } from '../constants/geo'
import {
  computeDashboard,
  createMonitorTask,
  getSession,
  getSessionProjectIds,
  login,
  logout,
} from './m1-data'
import type { DateRange, EngineName } from '../types/geo'
import type { CreateMonitorTaskPayload, DashboardFilter, LoginPayload } from '../types/m1'

interface MockOptions {
  url: string
  type: string
  body?: string
}

const ok = <T>(data: T) => ({ code: 0, message: 'ok', data })
const fail = (message: string) => ({ code: 1, message, data: null })

function parseQuery(url: string): URLSearchParams {
  const index = url.indexOf('?')
  return new URLSearchParams(index >= 0 ? url.slice(index + 1) : '')
}

function parseBody(body?: string): Record<string, unknown> {
  if (!body) return {}
  try {
    return JSON.parse(body) as Record<string, unknown>
  } catch {
    return {}
  }
}

function normalizeRange(value: string | null): DateRange {
  return value === '7d' || value === '90d' || value === 'custom' ? value : '30d'
}

// GET /api/geo/overview?range=30d
Mock.mock(/^\/api\/geo\/overview(?:\?.*)?$/, 'get', (options: MockOptions) => {
  const params = parseQuery(options.url)
  return ok(getOverview(normalizeRange(params.get('range'))))
})

// GET /api/geo/keywords?keyword=&engine=&range=
Mock.mock(/^\/api\/geo\/keywords(?:\?.*)?$/, 'get', (options: MockOptions) => {
  const params = parseQuery(options.url)
  return ok(getKeywords({
    keyword: params.get('keyword') ?? '',
    engine: params.get('engine') ?? '',
    range: normalizeRange(params.get('range')),
  }))
})

// POST /api/geo/keywords
Mock.mock(/^\/api\/geo\/keywords(?:\?.*)?$/, 'post', (options: MockOptions) => {
  const body = parseBody(options.body)
  const keyword = String(body.keyword ?? '').trim()
  if (!keyword) return fail('关键词不能为空')

  return ok(createKeyword({
    keyword,
    category: String(body.category ?? '核心品牌词'),
    engines: Array.isArray(body.engines) ? (body.engines as EngineName[]) : [],
  }))
})

// GET /api/geo/citations?engine=&limit=
Mock.mock(/^\/api\/geo\/citations(?:\?.*)?$/, 'get', (options: MockOptions) => {
  const params = parseQuery(options.url)
  const limit = Number(params.get('limit'))
  return ok(getCitations({
    engine: params.get('engine') ?? '',
    limit: Number.isFinite(limit) && limit > 0 ? limit : 6,
  }))
})

// POST /api/geo/engines/analyze
Mock.mock(/^\/api\/geo\/engines\/analyze(?:\?.*)?$/, 'post', (options: MockOptions) => {
  const body = parseBody(options.body)
  const engine = String(body.engine ?? '') as EngineName
  if (!ENGINES.includes(engine)) return fail('不支持的 AI 引擎')
  return ok(analyzeEngine(engine))
})

function detectDevice(): string {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown'
  const os = /Windows/i.test(ua)
    ? 'Windows'
    : /Mac/i.test(ua)
      ? 'macOS'
      : /Android/i.test(ua)
        ? 'Android'
        : /iPhone|iPad/i.test(ua)
          ? 'iOS'
          : 'Other'
  const browser = /Edg\//i.test(ua)
    ? 'Edge'
    : /Chrome\//i.test(ua)
      ? 'Chrome'
      : /Firefox\//i.test(ua)
        ? 'Firefox'
        : 'Other'
  return `${os} · ${browser}`
}

// POST /api/auth/login
Mock.mock(/^\/api\/auth\/login(?:\?.*)?$/, 'post', (options: MockOptions) => {
  const body = parseBody(options.body)
  const result = login(
    { account: String(body.account ?? ''), password: String(body.password ?? '') } as LoginPayload,
    {
      ip: `192.168.1.${Mock.Random.integer(10, 250)}`,
      device: detectDevice(),
    },
  )
  return result
})

// GET /api/auth/me
Mock.mock(/^\/api\/auth\/me(?:\?.*)?$/, 'get', () => ok(getSession()))

// POST /api/auth/logout
Mock.mock(/^\/api\/auth\/logout(?:\?.*)?$/, 'post', () => {
  logout()
  return ok({ success: true })
})

// GET /api/geo/dashboard
Mock.mock(/^\/api\/geo\/dashboard(?:\?.*)?$/, 'get', (options: MockOptions) => {
  const params = parseQuery(options.url)
  const filter: DashboardFilter = {
    customerId: params.get('customerId') ?? 'all',
    projectId: params.get('projectId') ?? 'all',
    brandId: params.get('brandId') ?? 'all',
    range: normalizeRange(params.get('range')),
    startDate: params.get('startDate') ?? undefined,
    endDate: params.get('endDate') ?? undefined,
  }
  return ok(computeDashboard(filter, getSessionProjectIds()))
})

// POST /api/geo/monitor-tasks
Mock.mock(/^\/api\/geo\/monitor-tasks(?:\?.*)?$/, 'post', (options: MockOptions) => {
  const body = parseBody(options.body)
  const name = String(body.name ?? '').trim()
  if (!name) return fail('任务名称不能为空')
  return ok(createMonitorTask(body as unknown as CreateMonitorTaskPayload))
})

export function setupMock(): void {
  // 路由在模块加载时已注册；此处作为显式初始化入口供 main.tsx 调用
}
