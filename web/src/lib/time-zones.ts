const FALLBACK_ZONES = [
  'Asia/Seoul',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Singapore',
  'Australia/Sydney',
  'Pacific/Auckland',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Paris',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'UTC',
] as const

export function listIanaTimeZones(): string[] {
  try {
    const fn = (
      Intl as unknown as { supportedValuesOf?: (key: string) => string[] }
    ).supportedValuesOf
    if (typeof fn === 'function') {
      const all = fn.call(Intl, 'timeZone')
      return [...all].sort((a, b) => a.localeCompare(b))
    }
  } catch {
    /* ignore */
  }
  return [...FALLBACK_ZONES]
}

export const DEFAULT_TIME_ZONE = 'Asia/Seoul'
