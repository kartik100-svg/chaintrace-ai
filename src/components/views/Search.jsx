import { useMemo, useState } from 'react'
import { useCase } from '../../state/CaseContext.jsx'
import ViewHead from '../ui/ViewHead.jsx'
import Card from '../ui/Card.jsx'
import Badge from '../ui/Badge.jsx'
import Button from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import { fmtTime, fmtDur, fmtNumber } from '../../utils/format.js'
import { exportRecordsToCSV } from '../../utils/exportCsv.js'

export default function Search() {
  const { state, addChainBlock } = useCase()
  const { records, riskScores } = state

  const [q, setQ] = useState('')
  const [proto, setProto] = useState('')
  const [risk, setRisk] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const protocols = useMemo(() => Array.from(new Set(records.map((r) => r.protocol))).sort(), [records])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    const from = dateFrom ? new Date(dateFrom) : null
    const to = dateTo ? new Date(`${dateTo}T23:59:59`) : null
    return records.filter((r) => {
      if (query && !(r.aParty.toLowerCase().includes(query) || r.bParty.toLowerCase().includes(query) || r.ip.toLowerCase().includes(query) || r.device.toLowerCase().includes(query))) return false
      if (proto && r.protocol !== proto) return false
      if (from && r.time < from) return false
      if (to && r.time > to) return false
      if (risk) {
        const rr = riskScores.get(r.aParty)
        if (!rr || rr.level !== risk) return false
      }
      return true
    })
  }, [records, q, proto, risk, dateFrom, dateTo, riskScores])

  const clearFilters = () => { setQ(''); setProto(''); setRisk(''); setDateFrom(''); setDateTo('') }

  const handleExport = () => {
    if (!filtered.length) return
    exportRecordsToCSV(filtered, riskScores)
    addChainBlock('Report Exported', `${filtered.length} records exported to CSV`)
  }

  return (
    <div className="animate-fadeIn">
      <ViewHead
        eyebrow="Requirement 8"
        title="Search Records"
        desc="Search across mobile numbers, IPs, dates, and protocol — instead of scrolling through millions of raw rows."
        actions={<Button variant="primary" onClick={handleExport}>Export CSV</Button>}
      />

      <Card className="mb-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search number, IP, device..."
            className="col-span-1 sm:col-span-2 lg:col-span-2 bg-inset border border-line rounded-md px-3 py-2 text-[12.5px] text-text-hi placeholder:text-text-dim2 focus:outline-none focus:border-cyan-dim"
          />
          <select value={proto} onChange={(e) => setProto(e.target.value)} className="bg-inset border border-line rounded-md px-3 py-2 text-[12.5px] text-text-hi focus:outline-none focus:border-cyan-dim">
            <option value="">All protocols</option>
            {protocols.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={risk} onChange={(e) => setRisk(e.target.value)} className="bg-inset border border-line rounded-md px-3 py-2 text-[12.5px] text-text-hi focus:outline-none focus:border-cyan-dim">
            <option value="">All risk levels</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <div className="flex gap-2">
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-1/2 bg-inset border border-line rounded-md px-2 py-2 text-[11.5px] text-text-hi focus:outline-none focus:border-cyan-dim" />
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-1/2 bg-inset border border-line rounded-md px-2 py-2 text-[11.5px] text-text-hi focus:outline-none focus:border-cyan-dim" />
          </div>
        </div>
        <div className="flex items-center justify-between mt-3">
          <span className="text-[11.5px] text-text-dim">
            {fmtNumber(filtered.length)} of {fmtNumber(records.length)} records match current filters
          </span>
          <button onClick={clearFilters} className="text-[11.5px] text-cyan hover:underline">Clear filters</button>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        {records.length === 0 ? (
          <div className="p-6"><EmptyState message="Upload or load a dataset first." /></div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-[12px] whitespace-nowrap">
              <thead>
                <tr className="text-left text-text-dim2 font-mono text-[10px] uppercase tracking-wide border-b border-line">
                  {['Time', 'A-Party', 'B-Party', 'IP', 'Duration', 'Protocol', 'Port', 'Risk'].map((h) => (
                    <th key={h} className="px-3 py-2.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 300).map((r) => {
                  const rr = riskScores.get(r.aParty)
                  const level = rr ? rr.level : 'low'
                  return (
                    <tr key={r.id} className="border-b border-line-soft hover:bg-panel-raised">
                      <td className="px-3 py-2 font-mono text-text-dim">{fmtTime(r.time)}</td>
                      <td className="px-3 py-2 font-medium text-text-hi">{r.aParty}</td>
                      <td className="px-3 py-2 font-medium text-text-hi">{r.bParty}</td>
                      <td className="px-3 py-2 text-text-mid font-mono">{r.ip}</td>
                      <td className="px-3 py-2 text-text-mid">{fmtDur(r.duration)}</td>
                      <td className="px-3 py-2"><span className="px-1.5 py-0.5 rounded bg-inset border border-line text-[10.5px] font-mono">{r.protocol}</span></td>
                      <td className="px-3 py-2 text-text-mid">{r.port}</td>
                      <td className="px-3 py-2"><Badge level={level}>{level}</Badge></td>
                    </tr>
                  )
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="text-center py-8 text-text-dim">No matching records for these filters.</td></tr>
                )}
              </tbody>
            </table>
            {filtered.length > 300 && (
              <div className="text-center text-[11px] text-text-dim2 py-2 border-t border-line-soft">
                Showing first 300 of {fmtNumber(filtered.length)} matching records — narrow your filters or export CSV for the full set.
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
