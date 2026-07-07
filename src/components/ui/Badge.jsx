const LEVEL_STYLES = {
  high: 'bg-red-dim text-red border-red/30',
  medium: 'bg-amber-dim text-amber border-amber/30',
  low: 'bg-green-dim text-green border-green/30'
}

export default function Badge({ level = 'low', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-mono text-[10.5px] tracking-wide uppercase ${LEVEL_STYLES[level] || LEVEL_STYLES.low} ${className}`}
    >
      {children}
    </span>
  )
}
