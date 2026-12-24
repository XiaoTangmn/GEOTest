import type { NavKey } from '../types/geo'

export type { NavKey }

interface SidebarProps {
  active: NavKey
  onChange: (key: NavKey) => void
}

const NAV_ITEMS: Array<{ key: NavKey; label: string; icon: string; group: string }> = [
  { key: 'overview', label: '数据概览', icon: 'grid', group: '工作台' },
  { key: 'keywords', label: '关键词监测', icon: 'search', group: '监测中心' },
  { key: 'citations', label: '引用动态', icon: 'quote', group: '监测中心' },
  { key: 'engines', label: '引擎诊断', icon: 'spark', group: '监测中心' },
]

function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm0 0 4.35 4.35',
    quote: 'M7 7h4v4H7zm0 0c0-2 1.5-3 3-3m7 3h4v4h-4zm0 0c0-2 1.5-3 3-3M7 11c0 3-2 4-2 6h4m8-6c0 3-2 4-2 6h4',
    spark: 'M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z',
  }
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name] ?? paths.grid} />
    </svg>
  )
}

export default function Sidebar({ active, onChange }: SidebarProps) {
  const groups = ['工作台', '监测中心']

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">GEO</div>
        <div>
          <div className="brand-name">GeoStudio</div>
          <div className="brand-sub">生成式引擎优化平台</div>
        </div>
      </div>

      <nav className="nav">
        {groups.map((group) => (
          <div className="nav-group" key={group}>
            <div className="nav-group-title">{group}</div>
            {NAV_ITEMS.filter((item) => item.group === group).map((item) => (
              <button
                key={item.key}
                type="button"
                className={`nav-item ${active === item.key ? 'is-active' : ''}`}
                onClick={() => onChange(item.key)}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="workspace-badge">
          <span className="status-dot" />
          <div>
            <div className="workspace-title">Demo 工作区</div>
            <div className="workspace-sub">Mock 数据已连接</div>
          </div>
        </div>
      </div>
    </aside>
  )
}
