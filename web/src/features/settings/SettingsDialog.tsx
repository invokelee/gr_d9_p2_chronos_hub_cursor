import { useMemo, useState } from 'react'
import { Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { listIanaTimeZones } from '@/lib/time-zones'
import { useAppStore } from '@/stores/useAppStore'

export function SettingsDialog() {
  const theme = useAppStore((s) => s.theme)
  const setTheme = useAppStore((s) => s.setTheme)
  const clockMode = useAppStore((s) => s.clockMode)
  const setClockMode = useAppStore((s) => s.setClockMode)
  const timeZoneId = useAppStore((s) => s.timeZoneId)
  const setTimeZoneId = useAppStore((s) => s.setTimeZoneId)
  const timeSyncEnabled = useAppStore((s) => s.timeSyncEnabled)
  const setTimeSyncEnabled = useAppStore((s) => s.setTimeSyncEnabled)
  const lastSyncAt = useAppStore((s) => s.lastSyncAt)
  const syncError = useAppStore((s) => s.syncError)
  const syncNow = useAppStore((s) => s.syncNow)

  const zones = useMemo(() => listIanaTimeZones(), [])
  const [q, setQ] = useState('')
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase()
    if (!n) return zones.slice(0, 80)
    return zones.filter((z) => z.toLowerCase().includes(n)).slice(0, 80)
  }, [q, zones])

  const selectOptions = useMemo(() => {
    const set = new Set(filtered)
    if (!set.has(timeZoneId)) set.add(timeZoneId)
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [filtered, timeZoneId])

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Settings">
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="theme">Dark mode</Label>
            <Switch id="theme" checked={theme === 'dark'} onCheckedChange={(c) => setTheme(c ? 'dark' : 'light')} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="clock">Analog clock</Label>
            <Switch
              id="clock"
              checked={clockMode === 'analog'}
              onCheckedChange={(c) => setClockMode(c ? 'analog' : 'digital')}
            />
          </div>
          <div className="space-y-2">
            <Label>Time zone (IANA)</Label>
            <Input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select
              className="flex h-10 w-full rounded-md border border-border bg-background px-2 text-sm"
              value={timeZoneId}
              onChange={(e) => setTimeZoneId(e.target.value)}
            >
              {selectOptions.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">Default: Asia/Seoul. Search refines the list (max 80 rows).</p>
          </div>
          <div className="space-y-3 rounded-lg border border-border p-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="sync">HTTP time alignment</Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  Approximates NTP via HTTPS (see spec §4-3). Not for legal timestamps.
                </p>
              </div>
              <Switch
                id="sync"
                checked={timeSyncEnabled}
                onCheckedChange={(v) => {
                  setTimeSyncEnabled(v)
                  if (v) void syncNow()
                }}
              />
            </div>
            <Button variant="outline" size="sm" onClick={() => void syncNow()} disabled={!timeSyncEnabled}>
              Sync now
            </Button>
            {lastSyncAt ? (
              <p className="text-xs text-muted-foreground">Last sync: {new Date(lastSyncAt).toLocaleString()}</p>
            ) : null}
            {syncError ? <p className="text-xs text-red-600 dark:text-red-400">{syncError}</p> : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
