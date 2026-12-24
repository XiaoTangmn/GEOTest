import { useState, type FormEvent } from 'react'
import { geoApi } from '../api/geo'
import { ENGINES, KEYWORD_CATEGORIES } from '../constants/geo'
import type { EngineName } from '../types/geo'

interface KeywordModalProps {
  open: boolean
  onClose: () => void
  onCreated: () => void
}

export default function KeywordModal({ open, onClose, onCreated }: KeywordModalProps) {
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState(KEYWORD_CATEGORIES[0])
  const [engines, setEngines] = useState<EngineName[]>(['豆包'])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!open) return null

  const toggleEngine = (name: EngineName) => {
    setEngines((prev) => prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name])
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const trimmed = keyword.trim()
    if (!trimmed) {
      setError('请输入关键词')
      return
    }
    if (engines.length === 0) {
      setError('请至少选择一个监测引擎')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await geoApi.createKeyword({ keyword: trimmed, category, engines })
      setKeyword('')
      setEngines(['豆包'])
      onCreated()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : '提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-mask" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="新增监测关键词" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>新增监测关键词</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="关闭">×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <label className="field">
              <span>关键词</span>
              <input
                className="input"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="例如：AI 搜索优化工具推荐"
                autoFocus
              />
            </label>
            <label className="field">
              <span>分类</span>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {KEYWORD_CATEGORIES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
            <div className="field">
              <span>监测引擎</span>
              <div className="engine-checks">
                {ENGINES.map((name) => (
                  <label key={name} className={`check-chip ${engines.includes(name) ? 'is-checked' : ''}`}>
                    <input
                      type="checkbox"
                      checked={engines.includes(name)}
                      onChange={() => toggleEngine(name)}
                    />
                    {name}
                  </label>
                ))}
              </div>
            </div>
            {error && <div className="form-error">{error}</div>}
            <p className="modal-hint">提交将调用 POST /api/geo/keywords，由 mockjs 写入内存数据源。</p>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>取消</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? '提交中...' : '确认添加'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
