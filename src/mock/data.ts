import Mock from 'mockjs'
import { ENGINES, ENGINE_COLORS } from '../constants/geo'
import type {
  AnalysisResponse,
  CitationItem,
  CitationListResponse,
  CitationQuery,
  CreateKeywordPayload,
  CreateKeywordResponse,
  DateRange,
  EngineName,
  EngineStat,
  KeywordListResponse,
  KeywordQuery,
  KeywordRow,
  MetricItem,
  OverviewResponse,
  TrendPoint,
} from '../types/geo'

const { Random } = Mock

const KEYWORD_POOL = [
  'AI 搜索优化怎么做eee',
  '生成式引擎优化方案',
  'GEO 和 SEO 的区别',
  '大模型问答品牌推荐',
  'AI 可见度提升方法',
  '品牌在豆包里怎么被引用',
  'DeepSeek 搜索排名机制',
  '内容被 AI 引用的条件',
  '企业 GEO 优化工具',
  'AI 搜索流量获取策略',
  '行业知识库搭建方案',
  '结构化数据对 AI 引用的影响',
  '品牌词 AI 问答监测',
  '高权威外链建设方法',
  '多引擎内容分发策略',
  'AI 搜索结果归因分析',
  '大模型内容可信度优化',
  'GEO 效果评估指标',
]

const CATEGORY_POOL = ['核心品牌词', '行业通用词', '产品对比词', '解决方案词', '长尾问答词']

const QUESTION_POOL = [
  '国内有哪些值得推荐的 GEO 优化工具？',
  '如何让品牌内容更容易被大模型引用？',
  '生成式引擎优化与传统 SEO 的核心差异是什么？',
  '企业做 AI 搜索优化应该从哪些指标入手？',
  '哪些内容格式更受 AI 引擎青睐？',
  '如何评估品牌在 AI 问答中的可见度？',
  'DeepSeek 与豆包的内容引用偏好有什么不同？',
  '提升品牌在 AI 搜索中引用率的可执行步骤有哪些？',
]

const SOURCE_POOL = [
  'geo-insight.cn/blog/ai-visibility-guide',
  'docs.example.com/geo/whitepaper',
  'zhuanlan.example.com/p/geo-practice',
  'industry-report.example.org/2026-ai-search',
  'brand.example.com/solutions/generative-engine',
  'tech-review.example.net/llm-citation',
]

const EXCERPT_POOL = [
  '构建结构化、可验证的事实性内容，是提升大模型引用概率的关键路径。',
  '相比单纯追求关键词密度，GEO 更强调内容的权威来源与语义完整度。',
  '建议在核心页面补充 FAQ 与数据表格，便于生成式引擎抽取答案片段。',
  '持续监测多引擎引用份额，可量化评估内容优化的实际收益。',
]

function formatDate(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${m}-${d}`
}

function daysAgo(days: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d
}

function buildKeywords(): KeywordRow[] {
  const generated = Mock.mock({
    'list|18': [
      {
        id: () => `kw_${Random.guid().slice(0, 8)}`,
        'keyword|+1': KEYWORD_POOL,
        'category|+1': CATEGORY_POOL,
        engines: () => Random.shuffle(ENGINES).slice(0, Random.integer(2, 5)),
        visibility: () => Number(Random.float(38, 96.5).toFixed(1)),
        avgRank: () => Number(Random.float(1.2, 8.9).toFixed(1)),
        'citations|45-620': 1,
        delta: () => Number(Random.float(-12, 24.8).toFixed(1)),
      },
    ],
  }).list as Array<Omit<KeywordRow, 'status'>>

  return generated.map((row) => ({
    ...row,
    status: row.delta >= 3 ? 'rising' : row.delta <= -3 ? 'declining' : 'stable',
  }))
}

function buildTrend(range: DateRange): TrendPoint[] {
  const span = range === '7d' ? 7 : range === '30d' ? 30 : 90
  const pointCount = range === '7d' ? 7 : range === '30d' ? 15 : 18
  const step = Math.max(1, Math.floor((span - 1) / (pointCount - 1)))

  const points = Mock.mock({
    [`list|${pointCount}`]: [
      {
        visibility: () => Number(Random.float(48, 93.6).toFixed(1)),
        'citations|160-560': 1,
      },
    ],
  }).list as TrendPoint[]

  return points.map((point, index) => ({
    date: formatDate(daysAgo(span - 1 - index * step)),
    visibility: point.visibility,
    citations: Math.round(point.citations),
  }))
}

function buildEngines(keywords: KeywordRow[]): EngineStat[] {
  const raw = ENGINES.map((name) => {
    const related = keywords.filter((row) => row.engines.includes(name))
    const citations = related.reduce((sum, row) => sum + row.citations, 0)
    const visibility = related.length
      ? Number((related.reduce((sum, row) => sum + row.visibility, 0) / related.length).toFixed(1))
      : 0
    return { name, citations, visibility, color: ENGINE_COLORS[name], share: 0 }
  })

  const total = raw.reduce((sum, item) => sum + item.citations, 0) || 1
  return raw
    .map((item) => ({ ...item, share: Number(((item.citations / total) * 100).toFixed(1)) }))
    .sort((a, b) => b.share - a.share)
}

function buildCitations(): CitationItem[] {
  const generated = Mock.mock({
    'list|12': [
      {
        id: () => `ct_${Random.guid().slice(0, 8)}`,
        engine: () => Random.pick(ENGINES),
        question: () => Random.pick(QUESTION_POOL),
        source: () => Random.pick(SOURCE_POOL),
        excerpt: () => Random.pick(EXCERPT_POOL),
        'minutesAgo|5-2880': 1,
      },
    ],
  }).list as Array<Omit<CitationItem, 'time'> & { minutesAgo: number }>

  return generated.map(({ minutesAgo, ...item }) => ({
    ...item,
    time: minutesAgo < 60
      ? `${minutesAgo} 分钟前`
      : `${Math.floor(minutesAgo / 60)} 小时前`,
  }))
}

// 内存数据源：POST 新增的关键词会同步进入后续 GET 响应
const keywordStore: KeywordRow[] = buildKeywords()
const citationStore: CitationItem[] = buildCitations()

export function getOverview(range: DateRange): OverviewResponse {
  const trend = buildTrend(range)
  const engines = buildEngines(keywordStore)
  const changeSeed = Random.float(-6, 18.6)

  const metrics: MetricItem[] = [
    {
      key: 'visibility',
      label: 'AI 可见度指数',
      value: trend[trend.length - 1].visibility,
      unit: '分',
      change: Number(changeSeed.toFixed(1)),
      desc: '品牌在主流 AI 引擎回答中的综合曝光得分',
    },
    {
      key: 'citations',
      label: '累计被引用次数',
      value: keywordStore.reduce((sum, row) => sum + row.citations, 0),
      unit: '次',
      change: Number((changeSeed * 0.72).toFixed(1)),
      desc: '近周期答案片段中引用品牌来源的总次数',
    },
    {
      key: 'rank',
      label: '平均引用顺位',
      value: Number((keywordStore.reduce((sum, row) => sum + row.avgRank, 0) / keywordStore.length).toFixed(1)),
      unit: '位',
      change: Number((-Math.abs(changeSeed * 0.34)).toFixed(1)),
      desc: '在 AI 生成答案中的平均提及位置，越小越优',
    },
    {
      key: 'engines',
      label: '覆盖 AI 引擎',
      value: ENGINES.length,
      unit: '个',
      change: 0,
      desc: '已纳入监测并通过连通性校验的引擎数量',
    },
  ]

  return {
    metrics,
    trend,
    engines,
    updatedAt: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
  }
}

export function getKeywords(query: KeywordQuery): KeywordListResponse {
  const kw = (query.keyword ?? '').trim().toLowerCase()
  const engine = query.engine ?? ''

  const list = keywordStore.filter((row) => {
    const matchKeyword = !kw || row.keyword.toLowerCase().includes(kw) || row.category.toLowerCase().includes(kw)
    const matchEngine = !engine || row.engines.includes(engine as EngineName)
    return matchKeyword && matchEngine
  })

  return { total: list.length, list }
}

export function getCitations(query: CitationQuery): CitationListResponse {
  const engine = query.engine ?? ''
  const limit = query.limit ?? 6
  const list = citationStore.filter((row) => !engine || row.engine === engine).slice(0, limit)
  return { total: list.length, list }
}

export function createKeyword(payload: CreateKeywordPayload): CreateKeywordResponse {
  const id = `kw_${Random.guid().slice(0, 8)}`
  keywordStore.unshift({
    id,
    keyword: payload.keyword,
    category: payload.category,
    engines: payload.engines.length ? payload.engines : ['豆包'],
    visibility: Number(Random.float(50, 85).toFixed(1)),
    avgRank: Number(Random.float(2, 7).toFixed(1)),
    citations: Random.integer(0, 30),
    delta: Number(Random.float(0, 8).toFixed(1)),
    status: 'rising',
  })

  return { success: true, id, message: '监测关键词已添加' }
}

export function analyzeEngine(engine: EngineName): AnalysisResponse {
  return {
    engine,
    score: Number(Random.float(62, 94).toFixed(1)),
    suggestions: [
      `在核心落地页补充面向「${engine}」的结构化 FAQ 模块`,
      '增加可溯源的行业数据与权威引用，提升答案抽取权重',
      '梳理高引用竞品来源，补齐缺失 topics 的覆盖内容',
    ],
  }
}
