import { fmtTime } from './format.js'

export function exportRecordsToCSV(records, riskScores) {
  const header = ['Time', 'A-Party', 'B-Party', 'IP', 'Duration(s)', 'Protocol', 'Port', 'Device', 'RiskLevel']
  const lines = [header.join(',')]
  records.forEach((r) => {
    const rr = riskScores.get(r.aParty)
    lines.push([
      fmtTime(r.time), r.aParty, r.bParty, r.ip, r.duration, r.protocol, r.port, r.device,
      rr ? rr.level : 'low'
    ].join(','))
  })
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'chaintrace_export.csv'
  a.click()
  URL.revokeObjectURL(a.href)
}
