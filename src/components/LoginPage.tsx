import { useEffect, useState, type FormEvent } from 'react'
import { authApi } from '../api/auth'
import { ApiError } from '../api/request'
import type { LoginResponse } from '../types/m1'

interface LoginPageProps {
  onSuccess: (session: LoginResponse) => void
}

interface LockState {
  failures: number
  lockUntil: number
}

function readAccountLock(account: string): LockState | null {
  try {
    const raw = window.localStorage.getItem('geo_m1_login_locks')
    if (!raw) return null
    const locks = JSON.parse(raw) as Record<string, LockState>
    return locks[account] ?? null
  } catch {
    return null
  }
}

export default function LoginPage({ onSuccess }: LoginPageProps) {
  const [account, setAccount] = useState('admin')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [locked, setLocked] = useState(false)
  const [remainSeconds, setRemainSeconds] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!locked || remainSeconds <= 0) return
    const timer = window.setInterval(() => {
      const lock = readAccountLock(account.trim())
      const seconds = lock ? Math.max(0, Math.ceil((lock.lockUntil - Date.now()) / 1000)) : 0
      setRemainSeconds(seconds)
      if (seconds <= 0) {
        setLocked(false)
        setError('账号已自动解锁，请重新登录')
        window.clearInterval(timer)
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [locked, remainSeconds, account])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setLocked(false)
    setSubmitting(true)
    try {
      const session = await authApi.login({ account: account.trim(), password })
      if (session) onSuccess(session)
    } catch (err) {
      const apiError = err instanceof ApiError ? err : null
      const message = err instanceof Error ? err.message : '登录失败，请稍后重试'
      setError(message)
      if (apiError && (apiError.code === 1002 || apiError.code === 1003)) {
        const lock = readAccountLock(account.trim())
        setRemainSeconds(lock ? Math.max(1, Math.ceil((lock.lockUntil - Date.now()) / 1000)) : 600)
        setLocked(true)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (demoAccount: string, demoPassword: string) => {
    setAccount(demoAccount)
    setPassword(demoPassword)
    setError('')
    setLocked(false)
  }

  return (
    <div className="login-shell">
      <section className="login-hero">
        <div className="login-hero-inner">
          <div className="brand">
            <div className="brand-mark">GEO</div>
            <div>
              <div className="brand-name">GeoStudio</div>
              <div className="brand-sub">生成式引擎优化平台</div>
            </div>
          </div>
          <h1>掌握品牌在 AI 搜索中的真实表现</h1>
          <p>统一监测提及率、推荐率、引用率与 GEO 综合评分，围绕多平台与竞品数据驱动内容优化决策。</p>
          <div className="login-features">
            <div><span className="status-dot" />多租户、多客户与多项目授权隔离</div>
            <div><span className="status-dot" />6 大 AI 平台与竞品指标同口径对比</div>
            <div><span className="status-dot" />待办预警与监测任务闭环管理</div>
          </div>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="login-card-head">
            <h2>账号密码登录</h2>
            <p>登录后可查看已授权租户下的客户与项目数据</p>
          </div>

          <form onSubmit={handleSubmit}>
            <label className="field">
              <span>账号</span>
              <input
                className="input"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="请输入账号"
                autoComplete="username"
                autoFocus
              />
            </label>
            <label className="field">
              <span>密码</span>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
                autoComplete="current-password"
              />
            </label>

            {error && <div className="form-error" role="alert">{error}</div>}
            {locked && (
              <div className="lock-hint">
                账号锁定倒计时：<strong>{Math.floor(remainSeconds / 60)} 分 {remainSeconds % 60} 秒</strong>
                （到期自动解锁）
              </div>
            )}

            <button className="btn btn-primary login-submit" type="submit" disabled={submitting || locked}>
              {submitting ? '登录中...' : locked ? '账号锁定中' : '登录工作台'}
            </button>
          </form>

          <div className="demo-accounts">
            <div className="demo-title">演示账号（点击填充）</div>
            <button type="button" className="demo-row" onClick={() => fillDemo('admin', 'Geo@2026')}>
              <span><strong>admin</strong> / Geo@2026</span>
              <span>市场负责人 · 全部客户</span>
            </button>
            <button type="button" className="demo-row" onClick={() => fillDemo('ops', 'Ops@2026')}>
              <span><strong>ops</strong> / Ops@2026</span>
              <span>运营人员 · 仅星河科技</span>
            </button>
            <p className="demo-note">安全策略：连续 5 次密码错误锁定账号 10 分钟，锁定状态持久化至本地。</p>
          </div>
        </div>
      </section>
    </div>
  )
}
