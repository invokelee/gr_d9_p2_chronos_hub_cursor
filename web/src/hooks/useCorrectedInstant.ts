import { useEffect, useMemo, useState } from 'react'
import { useAppStore } from '@/stores/useAppStore'

/** Corrected instant: OS time + optional HTTP offset when sync enabled. */
export function useCorrectedInstant(intervalMs: number): Date {
  const timeOffsetMs = useAppStore((s) => s.timeOffsetMs)
  const timeSyncEnabled = useAppStore((s) => s.timeSyncEnabled)
  const offset = timeSyncEnabled ? timeOffsetMs : 0
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])

  return useMemo(() => new Date(nowMs + offset), [nowMs, offset])
}
