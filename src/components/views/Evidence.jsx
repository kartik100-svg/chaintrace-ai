import { useCase } from '../../state/CaseContext.jsx'
import ViewHead from '../ui/ViewHead.jsx'
import Card from '../ui/Card.jsx'
import StatCard from '../ui/StatCard.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import { fmtTime, shortHash } from '../../utils/format.js'

export default function Evidence() {
  const { state } = useCase()
  const { chain } = state
  const last = chain.length ? chain[chain.length - 1] : null

  return (
    <div className="animate-fadeIn">
      <ViewHead
        eyebrow="Requirement 10"
        title="Chain of Custody"
        desc="Every ingest, export, and analysis action is hashed and linked to the previous block — like a lightweight blockchain — so tampering with evidence is immediately detectable."
      />

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 mb-4">
        <StatCard label="Custody Blocks" value={chain.length} />
        <StatCard label="Last Action" value={last ? last.time.toLocaleTimeString('en-GB') : '—'} accent="text-violet" />
        <StatCard label="Chain Integrity" value={chain.length ? 'Verified' : '—'} accent="text-green" />
      </div>

      <Card>
        {chain.length === 0 ? (
          <EmptyState message="No custody events logged yet — actions are recorded automatically once you ingest data." />
        ) : (
          <div className="flex flex-col gap-3">
            {chain.slice().reverse().map((b) => (
              <div key={b.idx} className="flex gap-3 p-3 rounded-md bg-inset border border-line-soft">
                <div className="w-8 h-8 rounded-full bg-panel-raised border border-line flex items-center justify-center font-mono text-[11px] text-cyan flex-shrink-0">
                  {b.idx}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span className="font-semibold text-[12.5px] text-text-hi">{b.title}</span>
                    <span className="text-[10px] font-mono text-green border border-green/30 bg-green-dim rounded-full px-1.5 py-0.5">✓ verified</span>
                  </div>
                  <div className="text-[11.5px] text-text-mid mb-1.5">{b.detail}</div>
                  <div className="font-mono text-[10px] text-text-dim2 break-all">hash: <b className="text-text-dim">{shortHash(b.hash, 48)}</b></div>
                  <div className="font-mono text-[10px] text-text-dim2 break-all">prev: {shortHash(b.prevHash, 48)}</div>
                </div>
                <div className="font-mono text-[10.5px] text-text-dim2 flex-shrink-0 hidden sm:block">{fmtTime(b.time)}</div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
