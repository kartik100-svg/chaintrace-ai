import { useCase } from '../../state/CaseContext.jsx'
import ViewHead from '../ui/ViewHead.jsx'
import Card from '../ui/Card.jsx'
import Badge from '../ui/Badge.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import { fmtTime } from '../../utils/format.js'

export default function Alerts() {
  const { state } = useCase()
  const { alerts, riskScores } = state

  const suspects = Array.from(riskScores.entries()).sort((a, b) => b[1].score - a[1].score)

  return (
    <div className="animate-fadeIn">
      <ViewHead
        eyebrow="Requirement 7"
        title="AI Detection & Risk Scoring"
        desc="Explainable, pattern-based anomaly detection: night-time activity, rapid fan-out bursts, and short-call signalling patterns."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-3.5">
        <Card>
          <h3 className="font-bold text-[13.5px] mb-3">Alerts feed</h3>
          {alerts.length === 0 ? (
            <EmptyState message="No suspicious patterns detected yet — upload or load a dataset first." />
          ) : (
            <div className="flex flex-col gap-2.5">
              {alerts.map((a) => (
                <div key={a.id} className="p-3 rounded-md bg-inset border border-line-soft">
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <div className="flex items-center gap-2">
                      <Badge level={a.severity}>{a.severity}</Badge>
                      <span className="font-semibold text-[13px] text-text-hi">{a.title}</span>
                    </div>
                    <span className="font-mono text-[10.5px] text-text-dim2 flex-shrink-0">{fmtTime(a.time)}</span>
                  </div>
                  <div className="text-[12px] text-text-mid">{a.detail}</div>
                  <div className="text-[11px] text-text-dim2 font-mono mt-1">A-Party: {a.suspect}</div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="font-bold text-[13.5px] mb-3">Suspect risk ranking</h3>
          {suspects.length === 0 ? (
            <EmptyState message="No suspects scored yet." />
          ) : (
            <div className="flex flex-col gap-2">
              {suspects.map(([number, r]) => (
                <div key={number} className="p-2.5 rounded-md bg-inset border border-line-soft">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono font-semibold text-text-hi text-[12.5px]">{number}</span>
                    <Badge level={r.level}>{r.score}/100</Badge>
                  </div>
                  <div className="h-1.5 rounded-full bg-line overflow-hidden mb-1.5">
                    <div
                      className={`h-full rounded-full ${r.level === 'high' ? 'bg-red' : r.level === 'medium' ? 'bg-amber' : 'bg-green'}`}
                      style={{ width: `${r.score}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-text-dim">{r.contactCount} distinct contacts · {r.recordCount} records</div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
