// ============================================================================
// ChainTrace AI — pattern-based anomaly detection & risk scoring.
// This is a lightweight, explainable heuristic engine (not a black box), so
// investigators can see exactly why a suspect was flagged.
// ============================================================================

const NIGHT_START_HOUR = 0
const NIGHT_END_HOUR = 5
const SHORT_CALL_SECONDS = 10
const FAN_OUT_WINDOW_MIN = 15
const FAN_OUT_THRESHOLD = 8
const SHORT_CALL_BURST_THRESHOLD = 6

function groupByAParty(records) {
  const map = new Map()
  for (const r of records) {
    if (!r.aParty) continue
    if (!map.has(r.aParty)) map.set(r.aParty, [])
    map.get(r.aParty).push(r)
  }
  return map
}

function detectNightActivity(records) {
  return records.filter((r) => {
    const h = r.time.getHours()
    return h >= NIGHT_START_HOUR && h < NIGHT_END_HOUR
  })
}

function detectFanOut(records) {
  // sliding window: same A-party contacting many distinct B-parties within a short window
  const sorted = [...records].sort((a, b) => a.time - b.time)
  const alerts = []
  for (let i = 0; i < sorted.length; i++) {
    const windowEnd = new Date(sorted[i].time.getTime() + FAN_OUT_WINDOW_MIN * 60000)
    const windowRecords = []
    for (let j = i; j < sorted.length && sorted[j].time <= windowEnd; j++) windowRecords.push(sorted[j])
    const distinctB = new Set(windowRecords.map((r) => r.bParty))
    if (distinctB.size >= FAN_OUT_THRESHOLD) {
      alerts.push({ start: sorted[i].time, count: distinctB.size, records: windowRecords })
    }
  }
  return alerts
}

function detectShortCallBursts(records) {
  const shortCalls = records.filter((r) => r.duration > 0 && r.duration <= SHORT_CALL_SECONDS)
  return shortCalls.length >= SHORT_CALL_BURST_THRESHOLD ? shortCalls : []
}

export function analyzeCase(records) {
  const byAParty = groupByAParty(records)
  const riskScores = new Map()
  const alerts = []

  for (const [aParty, rows] of byAParty.entries()) {
    let score = 0
    const reasons = []

    const nightRows = detectNightActivity(rows)
    if (nightRows.length >= 3) {
      score += 25
      reasons.push(`${nightRows.length} communications between midnight and 5 AM`)
      alerts.push({
        id: `alert_night_${aParty}`,
        severity: 'medium',
        suspect: aParty,
        title: 'Unusual late-night activity',
        detail: `${aParty} has ${nightRows.length} communications logged between 00:00–05:00.`,
        time: nightRows[nightRows.length - 1].time
      })
    }

    const fanOutHits = detectFanOut(rows)
    if (fanOutHits.length > 0) {
      const worst = fanOutHits.reduce((a, b) => (b.count > a.count ? b : a))
      score += 40
      reasons.push(`Contacted ${worst.count} distinct numbers within ${FAN_OUT_WINDOW_MIN} minutes`)
      alerts.push({
        id: `alert_fanout_${aParty}`,
        severity: 'high',
        suspect: aParty,
        title: 'Rapid fan-out communication burst',
        detail: `${aParty} contacted ${worst.count} distinct numbers within a ${FAN_OUT_WINDOW_MIN}-minute window starting ${worst.start.toLocaleString()}.`,
        time: worst.start
      })
    }

    const shortBursts = detectShortCallBursts(rows)
    if (shortBursts.length > 0) {
      score += 20
      reasons.push(`${shortBursts.length} calls under ${SHORT_CALL_SECONDS}s (possible signalling/ping pattern)`)
      alerts.push({
        id: `alert_short_${aParty}`,
        severity: 'medium',
        suspect: aParty,
        title: 'High volume of short-duration calls',
        detail: `${aParty} placed ${shortBursts.length} calls of ${SHORT_CALL_SECONDS}s or less — a pattern often seen in signalling abuse or coordination pings.`,
        time: shortBursts[shortBursts.length - 1].time
      })
    }

    const distinctContacts = new Set(rows.map((r) => r.bParty)).size
    if (distinctContacts > 25) {
      score += 15
      reasons.push(`${distinctContacts} distinct contacts overall — unusually wide network`)
    }

    score = Math.min(100, score)
    const level = score >= 55 ? 'high' : score >= 25 ? 'medium' : 'low'
    riskScores.set(aParty, { score, level, reasons, contactCount: distinctContacts, recordCount: rows.length })
  }

  alerts.sort((a, b) => b.time - a.time)
  return { riskScores, alerts }
}

export function buildGraphData(records) {
  const nodesMap = new Map()
  const linkMap = new Map()

  const ensureNode = (id) => {
    if (!nodesMap.has(id)) nodesMap.set(id, { id, count: 0 })
    return nodesMap.get(id)
  }

  for (const r of records) {
    if (!r.aParty || !r.bParty) continue
    ensureNode(r.aParty).count += 1
    ensureNode(r.bParty).count += 1
    const key = [r.aParty, r.bParty].sort().join('::')
    if (!linkMap.has(key)) {
      linkMap.set(key, { source: r.aParty, target: r.bParty, weight: 0 })
    }
    linkMap.get(key).weight += 1
  }

  return {
    nodes: Array.from(nodesMap.values()),
    links: Array.from(linkMap.values())
  }
}
