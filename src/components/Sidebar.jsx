import { useCase } from '../state/CaseContext.jsx'
import { shortHash } from '../utils/format.js'

const NAV_SECTIONS = [
  {
    label: 'Investigation',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
      { id: 'ingest', label: 'Upload & Parse', icon: 'upload' },
      { id: 'graph', label: 'Communication Graph', icon: 'graph' },
      { id: 'search', label: 'Search Records', icon: 'search' },
      { id: 'alerts', label: 'AI Alerts', icon: 'alert', badge: true }
    ]
  },
  {
    label: 'Case Records',
    items: [{ id: 'evidence', label: 'Chain of Custody', icon: 'shield' }]
  }
]

const ICONS = {
  grid: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" strokeLinejoin="round" />,
  upload: <path d="M12 16V4M7 9l5-5 5 5M4 20h16" strokeLinecap="round" strokeLinejoin="round" />,
  graph: <><circle cx="6" cy="6" r="2.3" /><circle cx="18" cy="6" r="2.3" /><circle cx="12" cy="18" r="2.3" /><path d="M8 7.3L11 16M16 7.3L13 16M8.5 6h7" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M20 20l-5-5" strokeLinecap="round" /></>,
  alert: <path d="M12 3l9 16H3l9-16zM12 10v4M12 17h.01" strokeLinecap="round" strokeLinejoin="round" />,
  shield: <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" strokeLinejoin="round" />
}

export default function Sidebar({ open, onNavigate }) {
  const { state } = useCase()

  return (
    <aside
      className={`
        fixed md:sticky top-[52px] left-0 z-40
        w-[216px] flex-shrink-0 bg-panel border-r border-line
        px-2.5 py-4 flex flex-col gap-0.5
        h-[calc(100vh-52px)] overflow-y-auto scrollbar-thin
        transition-transform duration-200
        ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
      `}
    >
      {NAV_SECTIONS.map((section) => (
        <div key={section.label}>
          <div className="font-mono text-[10px] tracking-[1.5px] text-text-dim2 uppercase px-2.5 pt-3 pb-1.5">
            {section.label}
          </div>
          {section.items.map((item) => {
            const active = state.activeView === item.id
            const count =
              item.id === 'search' ? state.records.length :
              item.id === 'alerts' ? state.alerts.length : null
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`
                  w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium
                  border transition-colors
                  ${active ? 'bg-inset text-cyan border-cyan-dim' : 'text-text-mid border-transparent hover:bg-panel-raised hover:text-text-hi'}
                `}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={`w-4 h-4 flex-shrink-0 ${active ? 'opacity-100' : 'opacity-85'}`}>
                  {ICONS[item.icon]}
                </svg>
                <span className="truncate">{item.label}</span>
                {count !== null && count > 0 && (
                  <span className={`ml-auto font-mono text-[10px] px-1.5 py-0.5 rounded-full border ${active ? 'bg-cyan-dim text-cyan border-transparent' : 'bg-inset text-text-dim border-line'}`}>
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      ))}

      <div className="mt-auto pt-3 px-2.5 border-t border-line-soft">
        <div className="font-mono text-[9.5px] text-text-dim2 leading-relaxed break-all">
          <b className="text-green block text-[9.5px] tracking-wide mb-1">LATEST BLOCK HASH</b>
          {state.chain.length ? shortHash(state.chain[state.chain.length - 1].hash, 40) : 'no dataset loaded — hash pending'}
        </div>
      </div>
    </aside>
  )
}
