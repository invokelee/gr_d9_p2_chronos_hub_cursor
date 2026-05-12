import { formatInTimeZone } from 'date-fns-tz'

/** Calendar day key in the given IANA zone (local civil date). */
export function dateKeyInZone(instant: Date, timeZone: string): string {
  return formatInTimeZone(instant, timeZone, 'yyyy-MM-dd')
}

export function parseDateKeyAsUtcNoon(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
}
