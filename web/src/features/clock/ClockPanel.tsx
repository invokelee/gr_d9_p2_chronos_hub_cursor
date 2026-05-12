import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/stores/useAppStore'
import { AnalogClock } from '@/features/clock/AnalogClock'
import { DigitalClock } from '@/features/clock/DigitalClock'

const SCALE_FACTOR = 0.82

/** Spec: S = W × ScaleFactor with 16:9 wrapper on clock panel. */
export function ClockPanel() {
  const clockMode = useAppStore((s) => s.clockMode)
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(320)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const cw = entries[0]?.contentRect.width ?? el.clientWidth
      setW(Math.max(160, cw))
    })
    ro.observe(el)
    setW(Math.max(160, el.clientWidth))
    return () => ro.disconnect()
  }, [])

  const s = w * SCALE_FACTOR

  return (
    <motion.div
      layout
      className="flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center rounded-xl border border-border bg-muted/30 p-4"
    >
      <div ref={ref} className="flex w-full max-w-full flex-col items-center justify-center">
        <div
          className="flex w-full max-w-full items-center justify-center rounded-lg bg-background/80"
          style={{
            aspectRatio: '16 / 9',
            maxWidth: '100%',
          }}
        >
          <div
            className="flex w-full items-center justify-center"
            style={{ maxWidth: s }}
          >
            {clockMode === 'digital' ? (
              <DigitalClock className="w-full text-center" layoutWidthPx={s} />
            ) : (
              <AnalogClock className="w-full" />
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
