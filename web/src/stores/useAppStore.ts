import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { fetchHttpTimeOffsetMs } from '@/lib/time-sync'
import { DEFAULT_TIME_ZONE } from '@/lib/time-zones'

export type Theme = 'light' | 'dark'
export type ClockMode = 'digital' | 'analog'

export interface TodoItem {
  id: string
  date: string
  title: string
  done: boolean
  createdAt: number
}

interface AppState {
  theme: Theme
  clockMode: ClockMode
  timeZoneId: string
  timeSyncEnabled: boolean
  timeOffsetMs: number
  lastSyncAt: number | null
  syncError: string | null
  todos: TodoItem[]
  selectedDateKey: string | null
  setTheme: (t: Theme) => void
  setClockMode: (m: ClockMode) => void
  setTimeZoneId: (id: string) => void
  setTimeSyncEnabled: (v: boolean) => void
  setSelectedDateKey: (key: string | null) => void
  addTodo: (date: string, title: string) => void
  toggleTodo: (id: string) => void
  removeTodo: (id: string) => void
  syncNow: () => Promise<void>
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      clockMode: 'digital',
      timeZoneId: DEFAULT_TIME_ZONE,
      timeSyncEnabled: false,
      timeOffsetMs: 0,
      lastSyncAt: null,
      syncError: null,
      todos: [],
      selectedDateKey: null,

      setTheme: (theme) => {
        set({ theme })
        document.documentElement.classList.toggle('dark', theme === 'dark')
      },

      setClockMode: (clockMode) => set({ clockMode }),

      setTimeZoneId: (timeZoneId) => set({ timeZoneId }),

      setTimeSyncEnabled: (timeSyncEnabled) =>
        set({ timeSyncEnabled, syncError: null }),

      setSelectedDateKey: (selectedDateKey) => set({ selectedDateKey }),

      addTodo: (date, title) => {
        const t = title.trim()
        if (!t) return
        const id = crypto.randomUUID()
        set((s) => ({
          todos: [...s.todos, { id, date, title: t, done: false, createdAt: Date.now() }],
        }))
      },

      toggleTodo: (id) =>
        set((s) => ({
          todos: s.todos.map((x) => (x.id === id ? { ...x, done: !x.done } : x)),
        })),

      removeTodo: (id) =>
        set((s) => ({
          todos: s.todos.filter((x) => x.id !== id),
        })),

      syncNow: async () => {
        const { timeZoneId } = get()
        set({ syncError: null })
        try {
          const offsetMs = await fetchHttpTimeOffsetMs(timeZoneId)
          set({ timeOffsetMs: offsetMs, lastSyncAt: Date.now(), syncError: null })
        } catch (e) {
          set({
            syncError: e instanceof Error ? e.message : 'Time sync failed',
          })
        }
      },
    }),
    {
      name: 'chronos-hub',
      partialize: (s) => ({
        theme: s.theme,
        clockMode: s.clockMode,
        timeZoneId: s.timeZoneId,
        timeSyncEnabled: s.timeSyncEnabled,
        timeOffsetMs: s.timeOffsetMs,
        lastSyncAt: s.lastSyncAt,
        todos: s.todos,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.theme === 'dark') {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
      },
    },
  ),
)
