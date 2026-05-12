import { ClockPanel } from '@/features/clock/ClockPanel'
import { CalendarPanel } from '@/features/calendar/CalendarPanel'
import { SettingsDialog } from '@/features/settings/SettingsDialog'

export function DashboardLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">ChronosHub</h1>
          <p className="text-xs text-muted-foreground">Your minimalist command center for time.</p>
        </div>
        <SettingsDialog />
      </header>
      <main className="min-h-0 flex-1 overflow-hidden p-3 sm:p-4">
        <div className="mx-auto flex h-[calc(100vh-4.25rem)] max-w-[1600px] min-h-0 flex-col gap-4 lg:h-[calc(100vh-5rem)] lg:flex-row lg:gap-6">
          <section className="flex min-h-[42vh] min-w-0 flex-[1] flex-col lg:min-h-0 lg:flex-[1]">
            <ClockPanel />
          </section>
          <section className="flex min-h-0 min-w-0 flex-[0.618] flex-col lg:max-w-none">
            <CalendarPanel />
          </section>
        </div>
      </main>
    </div>
  )
}
