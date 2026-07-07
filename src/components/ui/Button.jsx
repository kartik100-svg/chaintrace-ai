const VARIANTS = {
  primary: 'bg-gradient-to-br from-cyan to-[#1596ab] border-transparent text-[#04181c] hover:brightness-110',
  default: 'bg-panel-raised border-line text-text-hi hover:border-text-dim2 hover:bg-[#182130]',
  ghost: 'bg-transparent border-transparent text-text-mid hover:text-text-hi hover:bg-panel-raised'
}

export default function Button({ variant = 'default', size = 'md', className = '', children, ...props }) {
  const sizeClasses = size === 'sm' ? 'px-3 py-1.5 text-[11.5px]' : 'px-4 py-2 text-[12.5px]'
  return (
    <button
      className={`inline-flex items-center gap-1.5 rounded-md font-semibold border transition-colors whitespace-nowrap ${sizeClasses} ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
