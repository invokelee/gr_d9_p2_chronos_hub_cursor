import { formatInTimeZone } from 'date-fns-tz'
import { useCorrectedInstant } from '@/hooks/useCorrectedInstant'
import { useAppStore } from '@/stores/useAppStore'
import { cn } from '@/lib/cn'

type DigitalClockProps = {
  className?: string
  /** Clock panel inner width (px) — drives main digit size */
  layoutWidthPx: number
}

export function DigitalClock({ className, layoutWidthPx }: DigitalClockProps) {
  const timeZoneId = useAppStore((s) => s.timeZoneId)
  const now = useCorrectedInstant(200)

  const hh = formatInTimeZone(now, timeZoneId, 'HH')
  const mm = formatInTimeZone(now, timeZoneId, 'mm')
  const ss = formatInTimeZone(now, timeZoneId, 'ss')

  const w = Math.max(layoutWidthPx, 160)
  const boxH = w * (9 / 16)
  const mainPx = Math.min(Math.max(w * 0.26, 42), boxH * 0.5, 140)
  const secPx = Math.max(Math.round(mainPx * 0.48), 22)
  const subPx = Math.min(Math.max(w * 0.035, 11), 14)

  return (
    <div className={cn('flex w-full flex-col items-center justify-center px-1', className)}>
      <div
        className="flex flex-nowrap items-center justify-center gap-0 tabular-nums leading-none whitespace-nowrap"
        aria-label={formatInTimeZone(now, timeZoneId, 'HH:mm:ss')}
      >
        <span
          className="font-mono font-semibold tracking-tight text-foreground"
          style={{ fontSize: mainPx }}
        >
          {hh}:{mm}
        </span>
        <span
          className="font-mono font-semibold tabular-nums text-muted-foreground"
          style={{ fontSize: secPx }}
        >
          :{ss}
        </span>
      </div>
      <div className="mt-3 max-w-full truncate text-center text-muted-foreground" style={{ fontSize: subPx }}>
        {formatInTimeZone(now, timeZoneId, 'yyyy-MM-dd zzz')}
      </div>
    </div>
  )
}
