import type { SimEvent } from '@/lib/types'

export const EXPORT_HEADER = 'BULLION DIGITAL ACTIVITY LAB — EVENT REPORT'

function toRows(events: SimEvent[]) {
  return events.map((e) => ({
    timestamp: new Date(e.timestamp).toISOString(),
    category: e.category,
    eventId: e.id,
    simulatedAmount: e.amount,
    simulatedValue: e.value,
    status: e.status,
  }))
}

export function buildJsonExport(events: SimEvent[]): string {
  return JSON.stringify(
    {
      header: EXPORT_HEADER,
      environment: 'local',
      exportedAt: new Date().toISOString(),
      events: toRows(events),
    },
    null,
    2,
  )
}

export function buildCsvExport(events: SimEvent[]): string {
  const lines = [
    `# ${EXPORT_HEADER}`,
    'timestamp,category,event_id,amount,value,status',
    ...toRows(events).map((r) =>
      [r.timestamp, r.category, r.eventId, r.simulatedAmount, r.simulatedValue, r.status].join(','),
    ),
  ]
  return lines.join('\n')
}

export function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
