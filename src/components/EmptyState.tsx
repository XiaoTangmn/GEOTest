import { useState, type FormEvent } from 'react'
import { geoApi } from '../api/geo'
import { ENGINES } from '../constants/geo'
import type { Brand, Project } from '../types/m1'
import type { EngineName } from '../types/geo'

interface EmptyStateProps {
  scopeLabel: string
  projects: Project[]
  brands: Brand[]
  defaultProjectId: string
  onCreated: () => void
}

export default function EmptyState({
  scopeLabel,
  projects,
  brands,
  defaultProjectId,
  onCreated,
}: EmptyStateProps) {
  const [showModal, setShowModal] = useState(false)
  const [name, setName] = useState('')
  const [projectId, setProjectId] = useState(defaultProjectId !== 'all' ? defaultProjectId : projects[0]?.id ?? '')
  const [brandId, setBrandId] = useState('')
  const [platforms, setPlatforms] = useState<EngineName[]>(['豆包', 'DeepSeek'])
  const [frequency, setFrequency] = useState('每日监测')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const projectBrands = brands.filter((brand) => brand.projectId === projectId)

  const openCreate = () => {
    setName('')
    setProjectId(defaultProjectId !== 'all' ? defaultProjectId : projects[0]?.id ?? '')
    setBrandId('')
    setError('')
    setShowModal(true)
  }

  const togglePlatform = (platform: EngineName) => {
    setPlatforms((prev) => prev.includes(platform) ? prev.filter((item) => item !== platform) : [...prev, platform])
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('请输入监测任务名称')
      return
    }
    if (!projectId) {
      setError('请选择所属项目')
      return
    }
    const targetBrand = brandId || projectBrands[0]?.id
    if (!targetBrand) {
      setError('请选择监测品牌')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await geoApi.createMonitorTask({
        name: name.trim(),
        projectId,
        brandId: targetBrand,
        platforms,
        frequency,
      })
      setShowModal(false)
      onCreated()
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="card empty-guide">
        <div className="empty-illustration">GEO</div>
        <h2>当前范围尚无监测数据</h2>
        <p>
          <strong>{scopeLabel}</strong> 尚未配置监测任务。创建任务后，系统将按所选 AI 平台采集品牌提及、推荐与引用样本，
          并在本页生成完整的数据总览。
        </p>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + 创建监测任务
        </button>
        <div className="empty-steps">
          <span>1. 填写任务名称与监测范围</span>
          <span>2. 选择 AI 平台与采集频率</span>
          <span>3. 生成首批模拟监测数据</span>
        </div>
      </div>

      {showModal && (
        <div className="modal-mask" onClick={() => setShowModal(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="创建监测任务" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>创建监测任务</h3>
              <button type="button" className="icon-btn" onClick={() => setShowModal(false)} aria-label="关闭">×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <label className="field">
                  <span>任务名称</span>
                  <input
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="例如：星河智联品牌词监测"
                    autoFocus
                  />
                </label>
                <label className="field">
                  <span>所属项目</span>
                  <select
                    className="select"
                    value={projectId}
                    onChange={(e) => { setProjectId(e.target.value); setBrandId('') }}
                  >
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>{project.name}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>监测品牌</span>
                  <select className="select" value={brandId} onChange={(e) => setBrandId(e.target.value)}>
                    <option value="">自动选择项目默认品牌</option>
                    {projectBrands.map((brand) => (
                      <option key={brand.id} value={brand.id}>{brand.name}</option>
                    ))}
                  </select>
                </label>
                <div className="field">
                  <span>监测平台</span>
                  <div className="engine-checks">
                    {ENGINES.map((platform) => (
                      <label key={platform} className={`check-chip ${platforms.includes(platform) ? 'is-checked' : ''}`}>
                        <input type="checkbox" checked={platforms.includes(platform)} onChange={() => togglePlatform(platform)} />
                        {platform}
                      </label>
                    ))}
                  </div>
                </div>
                <label className="field">
                  <span>采集频率</span>
                  <select className="select" value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                    <option>每日监测</option>
                    <option>每 6 小时</option>
                    <option>每周监测</option>
                  </select>
                </label>
                {error && <div className="form-error">{error}</div>}
                <p className="modal-hint">提交将调用 POST /api/geo/monitor-tasks，由 mockjs 生成首批模拟样本。</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>取消</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? '创建中...' : '确认创建'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
