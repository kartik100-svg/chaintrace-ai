import { useCase } from '../../state/CaseContext.jsx'
import StatCard from '../ui/StatCard.jsx'
import Card from '../ui/Card.jsx'
import Badge from '../ui/Badge.jsx'
import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import ViewHead from '../ui/ViewHead.jsx'
import { fmtNumber, fmtTime } from '../../utils/format.js'

export default function Dashboard({ onNavigate }) {
  const { state, loadSample } = useCase()
  const { records, riskScores, alerts, chain } = state

  const highRisk = Array.from(riskScores.values()).filter((r) => r.level === 'high').length
  const uniqueAParties = riskScores.size

  return (
    <div className="animate-fadeIn">
      <ViewHead
        eyebrow="Investigation Overview"
        title="Case Dashboard"
        desc="Live summary of the currently loaded IPDR dataset — records, suspects, and AI-flagged patterns."
        actions={
          records.length === 0 && (
            <Button variant="primary" onClick={loadSample}>
              Load sample dataset
            </Button>
          )
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5">
        <StatCard label="Total Records" value={fmtNumber(records.length)} sub="normalized entries" />
        <StatCard label="Unique A-Parties" value={fmtNumber(uniqueAParties)} accent="text-violet" sub="suspects tracked" />
        <StatCard label="AI Alerts" value={fmtNumber(alerts.length)} accent="text-amber" sub={`${highRisk} high-risk`} />
        <StatCard label="Evidence Blocks" value={fmtNumber(chain.length)} accent="text-green" sub="chain of custody" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-3.5">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-[13.5px]">Recent AI alerts</h3>
            <button onClick={() => onNavigate('alerts')} className="text-cyan text-[11.5px] font-semibold hover:underline">
              View all →
            </button>
          </div>
          {alerts.length === 0 ? (
            <EmptyState message="No alerts yet — upload an IPDR file or load the sample dataset to run analysis." />
          ) : (
            <div className="flex flex-col gap-2">
              {alerts.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-start gap-3 p-2.5 rounded-md bg-inset border border-line-soft">
                  <Badge level={a.severity === 'high' ? 'high' : a.severity === 'medium' ? 'medium' : 'low'}>
                    {a.severity}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px] font-semibold text-text-hi">{a.title}</div>
                    <div className="text-[11.5px] text-text-mid mt-0.5">{a.detail}</div>
                  </div>
                  <div className="font-mono text-[10.5px] text-text-dim2 flex-shrink-0 hidden sm:block">
                    {fmtTime(a.time)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="font-bold text-[13.5px] mb-3">Pipeline status</h3>
          <PipelineMini step={records.length ? 6 : -1} />
          <div className="mt-4 pt-3 border-t border-line-soft flex flex-col gap-2">
            <Button variant="default" size="sm" onClick={() => onNavigate('ingest')}>
              Upload new IPDR file(s)
            </Button>
            <Button variant="ghost" size="sm" onClick={loadSample}>
              Regenerate sample data
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}

function PipelineMini({ step }) {
  const steps = ['Upload', 'Parse & normalize', 'Extract A/B parties', 'Build graph', 'AI detection', 'Risk scoring', 'Dashboard ready']
  return (
    <div className="flex flex-col gap-2">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-2.5">
          <div
            className={`w-4 h-4 rounded-full flex-shrink-0 border flex items-center justify-center text-[9px] font-bold
              ${i <= step ? 'bg-cyan-dim border-cyan text-cyan' : 'border-line text-text-dim2'}`}
          >
            {i <= step ? '✓' : ''}
          </div>
          <span className={`text-[12px] ${i <= step ? 'text-text-hi' : 'text-text-dim2'}`}>{s}</span>
        </div>
      ))}
    </div>
  )
}


