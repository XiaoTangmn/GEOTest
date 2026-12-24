export type NavKey = 'overview' | 'keywords' | 'citations' | 'engines'
export type DateRange = '7d' | '30d' | '90d' | 'custom'
export type EngineName = '豆包' | 'DeepSeek' | '文心一言' | '通义千问' | 'Kimi' | 'ChatGPT'

export interface MetricItem {
  key: 'visibility' | 'citations' | 'rank' | 'engines'
  label: string
  value: number
  unit: string
  change: number
  desc: string
}

export interface TrendPoint {
  date: string
  visibility: number
  citations: number
}

export interface EngineStat {
  name: EngineName
  share: number
  visibility: number
  citations: number
  color: string
}

export interface KeywordRow {
  id: string
  keyword: string
  category: string
  engines: EngineName[]
  visibility: number
  avgRank: number
  citations: number
  delta: number
  status: 'rising' | 'stable' | 'declining'
}

export interface CitationItem {
  id: string
  engine: EngineName
  question: string
  source: string
  excerpt: string
  time: string
}

export interface OverviewResponse {
  metrics: MetricItem[]
  trend: TrendPoint[]
  engines: EngineStat[]
  updatedAt: string
}

export interface KeywordQuery {
  keyword?: string
  engine?: string
  range?: DateRange
}

export interface KeywordListResponse {
  total: number
  list: KeywordRow[]
}

export interface CitationQuery {
  engine?: string
  limit?: number
}

export interface CitationListResponse {
  total: number
  list: CitationItem[]
}

export interface CreateKeywordPayload {
  keyword: string
  category: string
  engines: EngineName[]
}

export interface CreateKeywordResponse {
  success: boolean
  id: string
  message: string
}

export interface AnalysisResponse {
  engine: EngineName
  score: number
  suggestions: string[]
}
