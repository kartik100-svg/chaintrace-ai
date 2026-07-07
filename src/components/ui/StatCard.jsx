import Card from './Card.jsx'

export default function StatCard({ label, value, accent = 'text-cyan', sub }) {
  return (
    <Card className="flex flex-col gap-1">
      <div className="font-mono text-[10px] tracking-widest text-text-dim2 uppercase">{label}</div>
      <div className={`text-2xl font-extrabold ${accent}`}>{value}</div>
      {sub && <div className="text-[11.5px] text-text-mid">{sub}</div>}
    </Card>
  )
}
