/**
 * HTTP-based offset vs local `Date.now()` (not wire NTP).
 * RTT/2 midpoint estimate for request latency.
 */
export async function fetchHttpTimeOffsetMs(timeZoneId: string): Promise<number> {
  const t0 = performance.now()
  const wall0 = Date.now()

  const primary = `https://worldtimeapi.org/api/timezone/${encodeURIComponent(timeZoneId)}`
  try {
    const res = await fetch(primary)
    const t1 = performance.now()
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as { unixtime?: number }
    if (typeof data.unixtime !== 'number') throw new Error('Bad response')
    const serverUnixMs = data.unixtime * 1000
    const rtt = t1 - t0
    const clientAtMid = wall0 + rtt / 2
    return serverUnixMs - clientAtMid
  } catch {
    const fallbackUrl = `https://timeapi.io/api/Time/current/zone?timeZone=${encodeURIComponent(timeZoneId)}`
    const res = await fetch(fallbackUrl)
    const t1 = performance.now()
    if (!res.ok) throw new Error(`Fallback HTTP ${res.status}`)
    const data = (await res.json()) as { dateTime?: string }
    if (!data.dateTime) throw new Error('Bad fallback response')
    const serverUnixMs = Date.parse(data.dateTime)
    if (Number.isNaN(serverUnixMs)) throw new Error('Invalid dateTime')
    const rtt = t1 - t0
    const clientAtMid = wall0 + rtt / 2
    return serverUnixMs - clientAtMid
  }
}
