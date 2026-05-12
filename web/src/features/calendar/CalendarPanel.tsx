import { useEffect, useMemo, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/style.css'
import { dateKeyInZone, parseDateKeyAsUtcNoon } from '@/lib/dates'
import { useAppStore } from '@/stores/useAppStore'
import { TodoList } from '@/features/calendar/TodoList'

export function CalendarPanel() {
  const timeZoneId = useAppStore((s) => s.timeZoneId)
  const todos = useAppStore((s) => s.todos)
  const selectedDateKey = useAppStore((s) => s.selectedDateKey)
  const setSelectedDateKey = useAppStore((s) => s.setSelectedDateKey)

  useEffect(() => {
    if (!selectedDateKey) {
      setSelectedDateKey(dateKeyInZone(new Date(), timeZoneId))
    }
  }, [selectedDateKey, timeZoneId, setSelectedDateKey])

  const selectedDate = useMemo(
    () => (selectedDateKey ? parseDateKeyAsUtcNoon(selectedDateKey) : undefined),
    [selectedDateKey],
  )

  const todoKeys = useMemo(() => new Set(todos.map((t) => t.date)), [todos])

  const [month, setMonth] = useState<Date>(() => selectedDate ?? new Date())

  useEffect(() => {
    if (selectedDate) setMonth(selectedDate)
  }, [selectedDate])

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden rounded-xl border border-border bg-muted/20 p-4">
      <div className="min-h-0 flex-1 overflow-auto">
        <DayPicker
          mode="single"
          timeZone={timeZoneId}
          month={month}
          onMonthChange={setMonth}
          selected={selectedDate}
          onSelect={(d) => {
            if (d) setSelectedDateKey(dateKeyInZone(d, timeZoneId))
          }}
          modifiers={{
            hasTodo: (d) => todoKeys.has(dateKeyInZone(d, timeZoneId)),
          }}
          modifiersClassNames={{
            hasTodo: '!bg-accent !text-accent-foreground ring-1 ring-foreground/20',
          }}
          className="mx-auto [--rdp-accent-color:theme(colors.foreground)] [--rdp-background-color:theme(colors.background)]"
          classNames={{
            today: 'font-bold ring-2 ring-foreground/30 ring-offset-2 ring-offset-background rounded-md',
          }}
        />
      </div>
      {selectedDateKey ? (
        <TodoList dateKey={selectedDateKey} className="shrink-0 border-t border-border pt-4" />
      ) : null}
    </div>
  )
}
