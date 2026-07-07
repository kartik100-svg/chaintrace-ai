// ============================================================================
// ChainTrace AI — IPDR parsing & normalization engine
// Supports CSV, TXT (delimited), and JSON. Different telecom operators use
// different column names for the same field, so every field has a list of
// known aliases that we match against (case-insensitive, punctuation-insensitive).
// ============================================================================

const FIELD_ALIASES = {
  aParty: ['a-party', 'aparty', 'a_party', 'sender', 'caller', 'source', 'callingparty', 'msisdn', 'originator'],
  bParty: ['b-party', 'bparty', 'b_party', 'receiver', 'recipient', 'destination', 'calledparty', 'terminator'],
  ip: ['ip address', 'ipaddress', 'ip', 'sourceip', 'source_ip', 'srcip'],
  time: ['time', 'datetime', 'timestamp', 'date time', 'starttime', 'callstarttime'],
  duration: ['duration', 'callduration', 'sessiontime', 'session_time', 'durationsec', 'duration(s)'],
  protocol: ['protocol', 'application', 'service', 'app'],
  port: ['port', 'destport', 'dest_port', 'destinationport'],
  device: ['device', 'devicetype', 'imei', 'device_type', 'handset']
}

function normalizeKey(key) {
  return String(key).trim().toLowerCase().replace(/[\s_-]+/g, ' ').trim()
}

function buildAliasLookup() {
  const lookup = {}
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    aliases.forEach((alias) => {
      lookup[normalizeKey(alias)] = field
    })
  }
  return lookup
}
const ALIAS_LOOKUP = buildAliasLookup()

function mapRowToField(rawKey) {
  const norm = normalizeKey(rawKey)
  if (ALIAS_LOOKUP[norm]) return ALIAS_LOOKUP[norm]
  // loose contains-match fallback, e.g. "Calling Party Number"
  for (const [aliasNorm, field] of Object.entries(ALIAS_LOOKUP)) {
    if (norm.includes(aliasNorm) || aliasNorm.includes(norm)) return field
  }
  return null
}

function normalizeRow(rawRow, rowIndex) {
  const out = { aParty: '', bParty: '', ip: '', time: null, duration: 0, protocol: 'UNKNOWN', port: '-', device: 'Unknown' }
  for (const [rawKey, value] of Object.entries(rawRow)) {
    if (value === undefined || value === null || value === '') continue
    const field = mapRowToField(rawKey)
    if (!field) continue
    // don't overwrite an already-populated field with an empty alias match
    if (field === 'time') {
      const d = new Date(value)
      if (!isNaN(d.getTime())) out.time = d
    } else if (field === 'duration') {
      const n = parseFloat(value)
      if (!isNaN(n)) out.duration = n
    } else {
      out[field] = String(value).trim() || out[field]
    }
  }
  if (!out.time) out.time = new Date()
  if (!out.protocol) out.protocol = 'UNKNOWN'
  out.protocol = String(out.protocol).toUpperCase()
  out.id = `rec_${rowIndex}`
  return out
}

// ---------------------------------------------------------------------------
// Format-specific readers
// ---------------------------------------------------------------------------

function splitCSVLine(line, delimiter) {
  // Handles quoted fields containing the delimiter.
  const cells = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === delimiter && !inQuotes) {
      cells.push(cur)
      cur = ''
    } else {
      cur += ch
    }
  }
  cells.push(cur)
  return cells.map((c) => c.trim().replace(/^"|"$/g, ''))
}

function detectDelimiter(headerLine) {
  const candidates = [',', '\t', '|', ';']
  let best = ','
  let bestCount = -1
  for (const c of candidates) {
    const count = headerLine.split(c).length
    if (count > bestCount) { bestCount = count; best = c }
  }
  return best
}

function parseDelimited(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
  if (lines.length === 0) return []
  const delimiter = detectDelimiter(lines[0])
  const headers = splitCSVLine(lines[0], delimiter)
  const rows = []
  for (let i = 1; i < lines.length; i++) {
    const cells = splitCSVLine(lines[i], delimiter)
    const row = {}
    headers.forEach((h, idx) => { row[h] = cells[idx] })
    rows.push(row)
  }
  return rows
}

function parseJSON(text) {
  const data = JSON.parse(text)
  if (Array.isArray(data)) return data
  if (Array.isArray(data.records)) return data.records
  if (Array.isArray(data.data)) return data.data
  return [data]
}

export async function parseIPDRFile(file) {
  const text = await file.text()
  const ext = file.name.split('.').pop().toLowerCase()
  let rawRows = []

  if (ext === 'json') {
    rawRows = parseJSON(text)
  } else if (ext === 'csv' || ext === 'txt' || ext === 'tsv') {
    // some .txt/.json files masquerade under the wrong extension — sniff content
    const trimmed = text.trim()
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      rawRows = parseJSON(text)
    } else {
      rawRows = parseDelimited(text)
    }
  } else {
    throw new Error(`Unsupported file type ".${ext}" — supported formats are CSV, TXT and JSON`)
  }

  return rawRows.map((row, idx) => normalizeRow(row, `${file.name}_${idx}`))
}

export async function parseIPDRFiles(fileList) {
  const allRecords = []
  const perFileSummary = []
  for (const file of fileList) {
    const records = await parseIPDRFile(file)
    allRecords.push(...records)
    perFileSummary.push({ name: file.name, size: file.size, count: records.length })
  }
  return { records: allRecords, summary: perFileSummary }
}
