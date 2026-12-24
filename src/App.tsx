import { useCallback, useEffect, useState } from 'react'
import { geoApi } from './api/geo'
import CitationFeed from './components/CitationFeed'
import EngineDiagnosis from './components/EngineDiagnosis'
import EngineDistribution from './components/EngineDistribution'
import KeywordModal from './components/KeywordModal'
import KeywordTable from './components/KeywordTable'
import MetricCards from './components/MetricCards'
import Sidebar, { type NavKey } from './components/Sidebar'
import Topbar from './components/Topbar'
import TrendChart from './components/TrendChart'
import type {
  CitationItem,
  DateRange,
  EngineName,
  KeywordRow,
  OverviewResponse,
} from './types/geo'

export default function App() {
  const [active, setActive] = useState<NavKey>('overview')
  const [range, setRange] = useState<DateRange>('30d')
  const [selectedEngine, setSelectedEngine] = useState<EngineName | ''>('')
  const [diagnosisEngine, setDiagnosisEngine] = useState<EngineName>('豆包')
  const [keywordInput, setKeywordInput] = useState('')
  const [keywordSearch, setKeywordSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  const [overview, setOverview] = useState<OverviewResponse | null>(null)
  const [keywords, setKeywords] = useState<KeywordRow[]>([])
  const [keywordTotal, setKeywordTotal] = useState(0)
  const [citations, setCitations] = useState<CitationItem[]>([])
  const [updatedAt, setUpdatedAt] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => setKeywordSearch(keywordInput), 250)
    return () => window.clearTimeout(timer)
  }, [keywordInput])

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    setError('')

    try {
      const [overviewRes, keywordRes, citationRes] = await Promise.all([
        geoApi.getOverview(range),
        geoApi.getKeywords({ keyword: keywordSearch, engine: selectedEngine, range }),
        geoApi.getCitations({ engine: selectedEngine, limit: 12 }),
      ])
      setOverview(overviewRes)
      setKeywords(keywordRes.list)
      setKeywordTotal(keywordRes.total)
      setCitations(citationRes.list)
      setUpdatedAt(overviewRes.updatedAt)
    } catch (err) {
      setError(err instanceof Error ? err.message : '数据加载失败')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [range, keywordSearch, selectedEngine])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const handleEngineSelect = (engine: EngineName | '') => {
    setSelectedEngine(engine)
    if (engine) setDiagnosisEngine(engine)
  }

  const handleEngineFromCitation = (engine: EngineName) => {
    setDiagnosisEngine(engine)
    setActive('engines')
  }

  return (
    <div className="app-shell">
      <Sidebar active={active} onChange={setActive} />
      <div className="app-main">
        <Topbar
          active={active}
          range={range}
          onRangeChange={setRange}
          onRefresh={() => void loadData(true)}
          refreshing={refreshing}
          updatedAt={updatedAt}
        />

        <main className="content">
          {error && (
            <div className="alert">
              <span>数据请求失败：{error}</span>
              <button type="button" className="link-btn" onClick={() => void loadData(true)}>重试</button>
            </div>
          )}

          {loading && !overview ? (
            <div className="loading-state">正在加载 GEO 数据...</div>
          ) : (
            <>
              {active === 'overview' && overview && (
                <>
                  <div className="page-intro">
                    <div>
                      <h1>GEO 数据概览</h1>
                      <p>统一监测品牌在主流生成式 AI 引擎中的可见度、引用表现与优化机会</p>
                    </div>
                    <span className="live-badge"><span className="status-dot" />Mock API 实时联动</span>
                  </div>

                  <MetricCards metrics={overview.metrics} />

                  <div className="grid-2">
                    <TrendChart data={overview.trend} />
                    <EngineDistribution
                      engines={overview.engines}
                      selectedEngine={selectedEngine}
                      onSelect={handleEngineSelect}
                    />
                  </div>

                  <div className="grid-2">
                    <KeywordTable
                      list={keywords.slice(0, 6)}
                      total={keywordTotal}
                      keyword={keywordInput}
                      engine={selectedEngine}
                      onKeywordChange={setKeywordInput}
                      onEngineChange={setSelectedEngine}
                      onCreateClick={() => setModalOpen(true)}
                      onViewAll={() => setActive('keywords')}
                      compact
                    />
                    <div className="card feed-card">
                      <div className="card-header">
                        <div>
                          <h3>最近引用动态</h3>
                          <p className="card-sub">来自 GET /api/geo/citations</p>
                        </div>
                        <button type="button" className="link-btn" onClick={() => setActive('citations')}>
                          查看全部 →
                        </button>
                      </div>
                      <CitationFeed list={citations.slice(0, 5)} onEngineClick={handleEngineFromCitation} />
                    </div>
                  </div>
                </>
              )}

              {active === 'keywords' && (
                <>
                  <div className="page-intro">
                    <div>
                      <h1>关键词监测</h1>
                      <p>按关键词与 AI 引擎筛选，新增监测词将通过 POST 请求写入 mock 数据源</p>
                    </div>
                  </div>
                  <KeywordTable
                    list={keywords}
                    total={keywordTotal}
                    keyword={keywordInput}
                    engine={selectedEngine}
                    onKeywordChange={setKeywordInput}
                    onEngineChange={setSelectedEngine}
                    onCreateClick={() => setModalOpen(true)}
                  />
                </>
              )}

              {active === 'citations' && (
                <>
                  <div className="page-intro">
                    <div>
                      <h1>引用动态</h1>
                      <p>追踪品牌内容被各 AI 引擎引用的具体问答与来源页面</p>
                    </div>
                  </div>
                  <div className="card feed-card">
                    <div className="card-header">
                      <div>
                        <h3>引用记录</h3>
                        <p className="card-sub">共 {citations.length} 条 · 支持按引擎筛选</p>
                      </div>
                      <select
                        className="select"
                        value={selectedEngine}
                        onChange={(e) => setSelectedEngine(e.target.value as EngineName | '')}
                      >
                        <option value="">全部引擎</option>
                        {overview?.engines.map((item) => (
                          <option key={item.name} value={item.name}>{item.name}</option>
                        ))}
                      </select>
                    </div>
                    <CitationFeed list={citations} onEngineClick={handleEngineFromCitation} />
                  </div>
                </>
              )}

              {active === 'engines' && overview && (
                <>
                  <div className="page-intro">
                    <div>
                      <h1>引擎诊断</h1>
                      <p>按 AI 引擎分析品牌内容适配度并输出可执行的优化建议</p>
                    </div>
                  </div>
                  <EngineDiagnosis
                    engines={overview.engines}
                    selectedEngine={diagnosisEngine}
                    onSelect={setDiagnosisEngine}
                  />
                </>
              )}
            </>
          )}
        </main>
      </div>

      <KeywordModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => void loadData(true)}
      />
    </div>
  )
}
