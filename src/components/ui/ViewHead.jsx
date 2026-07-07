export default function ViewHead({ eyebrow, title, desc, actions }) {
  return (
    <div className="flex items-end justify-between gap-5 mb-5 flex-wrap">
      <div>
        <div className="font-mono text-[10.5px] tracking-[2px] text-cyan uppercase mb-1.5">{eyebrow}</div>
        <div className="text-xl md:text-[22px] font-extrabold tracking-tight">{title}</div>
        <div className="text-text-mid text-[13px] mt-1 max-w-[560px]">{desc}</div>
      </div>
      {actions && <div className="flex gap-2 flex-wrap">{actions}</div>}
    </div>
  )
}
