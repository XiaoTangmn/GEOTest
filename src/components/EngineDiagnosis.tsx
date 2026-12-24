import { useEffect, useState } from 'react'
import { geoApi } from '../api/geo'
import { ENGINES, ENGINE_COLORS } from '../constants/geo'
import type { AnalysisResponse, EngineName, EngineStat } from '../types/geo'

interface EngineDiagnosisProps {
  engines: EngineStat[]
  selectedEngine: EngineName
  onSelect: (engine: EngineName) => void
}

export default function EngineDiagnosis({ engines, selectedEngine, onSelect }: EngineDiagnosisProps) {
  const [result, setResult] = useState<AnalysisResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    geoApi.analyzeEngine(selectedEngine)
      .then((data) => {
        if (!cancelled) setResult(data)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : '诊断失败')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [selectedEngine])

  return (
    <div className="diagnosis-layout">
      <div className="card diagnosis-side">
        <div className="card-header">
          <div>
            <h3>选择 AI 引擎</h3>
            <p className="card-sub">切换后自动调用 POST /api/geo/engines/analyze</p>
          </div>
        </div>
        <div className="engine-list">
          {ENGINES.map((name) => {
            const stat = engines.find((item) => item.name === name)
            return (
              <button
                type="button"
                key={name}
                className={`engine-row ${selectedEngine === name ? 'is-selected' : ''}`}
                onClick={() => onSelect(name)}
              >
                <div className="engine-row-head">
                  <span className="engine-name">
                    <span className="engine-dot" style={{ backgroundColor: ENGINE_COLORS[name] }} />
                    {name}
                  </span>
                  <span className="engine-share">{stat?.share ?? 0}%</span>
                </div>
                <div className="engine-meta">可见度 {stat?.visibility ?? 0} 分 · 引用 {stat?.citations ?? 0} 次</div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="card diagnosis-main">
        <div className="card-header">
          <div>
            <h3>{selectedEngine} · 优化诊断</h3>
            <p className="card-sub">基于当前引用数据与内容结构生成的优化建议</p>
          </div>
        </div>
        {loading && <div className="empty-state">正在生成诊断结果...</div>}
        {error && <div className="form-error">{error}</div>}
        {result && !loading && (
          <>
            <div className="score-block">
              <div className="score-value">{result.score}<span>分</span></div>
              <div className="score-desc">
                <strong>引擎适配度良好</strong>
                <p>当前品牌内容在该引擎中的语义覆盖与引用稳定性处于可用水平，建议持续优化结构化信息。</p>
              </div>
            </div>
            <h4 className="suggest-title">优化建议</h4>
            <ol className="suggest-list">
              {result.suggestions.map((text, index) => (
                <li key={index}>{text}</li>
              ))}
            </ol>
          </>
        )}
      </div>
    </div>
  )
}
