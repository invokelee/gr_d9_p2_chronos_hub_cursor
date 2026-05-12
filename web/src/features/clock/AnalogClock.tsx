import { formatInTimeZone } from 'date-fns-tz'
import { useCorrectedInstant } from '@/hooks/useCorrectedInstant'
import { useAppStore } from '@/stores/useAppStore'

const CX = 100
const CY = 100

/** Outer rim — all ticks meet here */
const R_OUT = 92
/** Minute/second ticks: short, from here to rim */
const R_TICK_MINOR_IN = 88
/**
 * 5-minute (hour) ticks: same stroke as before, slightly shorter than earlier build.
 * Inner end placed so radial gap to numerals ≈ 2mm on a typical ~280–400px clock.
 * (viewBox 200 → ~3.8 user units ≈ 7–8px ≈ 2mm @ ~96dpi)
 */
const R_TICK_MAJOR_IN = 86
const NUM_FONT = 15
/** Approx. outer reach of digit bbox along radius from R_NUM (dominantBaseline central) */
const NUM_RADIAL_EXTENT = NUM_FONT * 0.55
const GAP_MAJOR_TO_NUM_MM = 2
/** user units ≈ mm when SVG maps ~100mm face to 200u → 2mm → 4u */
const GAP_MAJOR_TO_NUM_U = (GAP_MAJOR_TO_NUM_MM / 100) * 200
const R_NUM = R_TICK_MAJOR_IN - NUM_RADIAL_EXTENT - GAP_MAJOR_TO_NUM_U

export function AnalogClock({ className }: { className?: string }) {
  const timeZoneId = useAppStore((s) => s.timeZoneId)
  const now = useCorrectedInstant(80)

  const h = Number(formatInTimeZone(now, timeZoneId, 'H'))
  const m = Number(formatInTimeZone(now, timeZoneId, 'm'))
  const s = Number(formatInTimeZone(now, timeZoneId, 's'))

  const secDeg = -90 + s * 6
  const minDeg = -90 + m * 6 + s * 0.1
  const hourDeg = -90 + (h % 12) * 30 + m * 0.5

  return (
    <div className={className}>
      <svg viewBox="0 0 200 200" className="mx-auto h-full max-h-[min(100%,28rem)] w-full max-w-[min(100%,28rem)]">
        <circle cx={CX} cy={CY} r={R_OUT} className="fill-none stroke-border" strokeWidth={2} />

        {/* 60 minute/second ticks; every 5th is longer (hour positions) */}
        {Array.from({ length: 60 }, (_, j) => {
          const ang = (-90 + j * 6) * (Math.PI / 180)
          const isMajor = j % 5 === 0
          const rIn = isMajor ? R_TICK_MAJOR_IN : R_TICK_MINOR_IN
          const x1 = CX + rIn * Math.cos(ang)
          const y1 = CY + rIn * Math.sin(ang)
          const x2 = CX + R_OUT * Math.cos(ang)
          const y2 = CY + R_OUT * Math.sin(ang)
          return (
            <line
              key={`t-${j}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className={isMajor ? 'stroke-muted-foreground' : 'stroke-muted-foreground/55'}
              strokeWidth={isMajor ? 2.25 : 1}
              strokeLinecap="round"
            />
          )
        })}

        {/* 1–12 inside ticks, spaced inward from minor tick inner radius */}
        {Array.from({ length: 12 }, (_, idx) => {
          const num = idx === 0 ? 12 : idx
          const h12 = num === 12 ? 0 : num
          const ang = (-90 + h12 * 30) * (Math.PI / 180)
          const x = CX + R_NUM * Math.cos(ang)
          const y = CY + R_NUM * Math.sin(ang)
          return (
            <text
              key={num}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-foreground font-sans font-semibold"
              style={{ fontSize: NUM_FONT }}
            >
              {num}
            </text>
          )
        })}

        <line
          x1={String(CX)}
          y1={String(CY)}
          x2={String(CX)}
          y2="48"
          className="stroke-foreground"
          strokeWidth={5.5}
          strokeLinecap="round"
          style={{ transform: `rotate(${hourDeg}deg)`, transformOrigin: `${CX}px ${CY}px` }}
        />
        <line
          x1={String(CX)}
          y1={String(CY)}
          x2={String(CX)}
          y2="36"
          className="stroke-foreground"
          strokeWidth={3.5}
          strokeLinecap="round"
          style={{ transform: `rotate(${minDeg}deg)`, transformOrigin: `${CX}px ${CY}px` }}
        />
        <line
          x1={String(CX)}
          y1={String(CY)}
          x2={String(CX)}
          y2="28"
          className="stroke-amber-500 dark:stroke-amber-400"
          strokeWidth={1.5}
          strokeLinecap="round"
          style={{ transform: `rotate(${secDeg}deg)`, transformOrigin: `${CX}px ${CY}px` }}
        />
        <circle cx={CX} cy={CY} r="5" className="fill-amber-500 dark:fill-amber-400" />
      </svg>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        {formatInTimeZone(now, timeZoneId, 'yyyy-MM-dd')}
      </p>
    </div>
  )
}
