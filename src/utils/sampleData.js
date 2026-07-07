// Generates a realistic multi-schema sample IPDR dataset so the prototype can
// be demoed instantly without a real telecom export.
export function generateSampleRows() {
  const suspectA = '9876543210'
  const knownContacts = ['9988776655', '9911223344', '9900112233', '9877001122', '9812345678']
  const unknownPool = Array.from({ length: 40 }, (_, i) => '99' + (10000000 + i * 137).toString().slice(0, 8))
  const protocols = ['VOIP', 'HTTP', 'HTTPS', 'WHATSAPP', 'SMS', 'DATA']
  const rows = []
  const base = new Date()
  base.setHours(9, 0, 0, 0)
  base.setDate(base.getDate() - 2)

  // normal traffic — schema A: A-Party / B-Party / IP Address / Time ...
  for (let i = 0; i < 70; i++) {
    const t = new Date(base.getTime() + i * 23 * 60000 + Math.random() * 8 * 3600000)
    rows.push({
      'A-Party': suspectA,
      'B-Party': knownContacts[i % knownContacts.length],
      'IP Address': `103.21.${i % 50}.${(i * 7) % 255}`,
      Time: t.toISOString(),
      Duration: 30 + Math.floor(Math.random() * 400),
      Protocol: protocols[i % 2],
      Port: 5060,
      Device: 'Samsung Galaxy S21'
    })
  }

  // fan-out burst (suspicious) at 2 AM
  const burst = new Date(base.getTime())
  burst.setDate(burst.getDate() + 1)
  burst.setHours(2, 5, 0, 0)
  for (let i = 0; i < 14; i++) {
    const t = new Date(burst.getTime() + i * 45000)
    rows.push({
      'A-Party': suspectA,
      'B-Party': unknownPool[i],
      'IP Address': `45.${120 + i}.9.${i * 3}`,
      Time: t.toISOString(),
      Duration: 4 + Math.floor(Math.random() * 6),
      Protocol: 'VOIP',
      Port: 5060,
      Device: 'Samsung Galaxy S21'
    })
  }

  // second suspect — schema B: Sender / Receiver / IP / DateTime ...
  const suspectB = '9700011122'
  for (let i = 0; i < 10; i++) {
    const t = new Date(base.getTime() + i * 30 * 60000)
    t.setHours(23, i, 0, 0)
    rows.push({
      Sender: suspectB,
      Receiver: unknownPool[20 + i],
      IP: `77.88.${i}.${i + 10}`,
      DateTime: t.toISOString(),
      CallDuration: 3,
      Application: 'WHATSAPP',
      DestPort: 443,
      IMEI: 'Xiaomi Redmi Note'
    })
  }

  // background traffic — schema C: Caller / Recipient / SourceIP / Timestamp ...
  for (let i = 0; i < 25; i++) {
    const t = new Date(base.getTime() + i * 3600000)
    rows.push({
      Caller: unknownPool[(i + 5) % 40],
      Recipient: unknownPool[(i + 15) % 40],
      SourceIP: `182.70.${i}.5`,
      Timestamp: t.toISOString(),
      SessionTime: 60 + i * 4,
      Service: 'SMS',
      Port: '-',
      DeviceType: 'Feature Phone'
    })
  }

  return rows
}

export function generateSampleFile() {
  const rows = generateSampleRows()
  const blob = new Blob([JSON.stringify(rows)], { type: 'application/json' })
  return new File([blob], 'sample_ipdr_bundle.json', { type: 'application/json' })
}
