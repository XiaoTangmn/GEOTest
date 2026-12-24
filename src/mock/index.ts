import Mock from 'mockjs'
import {
  analyzeEngine,
  createKeyword,
  getCitations,
  getKeywords,
  getOverview,
} from './data'
import { ENGINES } from '../constants/geo'
import type { DateRange, EngineName } from '../types/geo'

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
  return value === '7d' || value === '90d' ? value : '30d'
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

export function setupMock(): void {
  // 路由在模块加载时已注册；此处作为显式初始化入口供 main.tsx 调用
}
