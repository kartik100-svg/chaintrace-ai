import { useEffect, useState } from 'react'

export default function Topbar({ onMenuClick }) {
  const [clock, setClock] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="h-[52px] flex items-center gap-3 md:gap-4 px-3 md:px-[18px] bg-panel border-b border-line sticky top-0 z-[100]">
      <button
        onClick={onMenuClick}
        className="md:hidden w-8 h-8 flex items-center justify-center rounded-md border border-line text-text-mid hover:text-cyan hover:border-cyan-dim flex-shrink-0"
        aria-label="Toggle navigation"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
          <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
        </svg>
      </button>

      <div className="flex items-center gap-2.5 flex-shrink-0">
        <div className="w-[26px] h-[26px] rounded-md bg-gradient-to-br from-cyan to-violet flex items-center justify-center flex-shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="#04181c" strokeWidth="2.5" className="w-[15px] h-[15px]">
            <circle cx="6" cy="6" r="2.5" />
            <circle cx="18" cy="6" r="2.5" />
            <circle cx="12" cy="18" r="2.5" />
            <path d="M8 7l7 9M16 7l-7 9" strokeLinecap="round" />
          </svg>
        </div>
        <div className="font-extrabold text-[14.5px] tracking-tight hidden sm:block">
          Chain<b className="text-cyan">Trace</b> AI
        </div>
      </div>

      <div className="font-mono text-[10.5px] text-text-dim bg-inset border border-line px-[9px] py-1 rounded-full items-center gap-1.5 tracking-wide hidden md:flex">
        <span className="w-1.5 h-1.5 rounded-full bg-green shadow-[0_0_8px_#3FD180] animate-pulseDot" />
        CASE #IPDR-2026-0417
      </div>

      <div className="flex-1" />

      <div className="font-mono text-[11.5px] text-text-dim tracking-wide hidden sm:block">
        {clock.toLocaleTimeString('en-GB')}
      </div>

      <div className="flex items-center gap-2 pl-1 pr-2.5 py-[5px] bg-inset border border-line rounded-full text-xs">
        <div className="w-[22px] h-[22px] rounded-full bg-gradient-to-br from-amber to-red flex items-center justify-center text-[10px] font-bold text-[#1a1005] flex-shrink-0">
          IO
        </div>
        <span className="hidden sm:inline text-text-mid">Investigating Officer</span>
      </div>
    </div>
  )
}
