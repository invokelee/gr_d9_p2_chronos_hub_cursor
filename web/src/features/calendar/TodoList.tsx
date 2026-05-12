import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAppStore } from '@/stores/useAppStore'
import { cn } from '@/lib/cn'

export function TodoList({ dateKey, className }: { dateKey: string; className?: string }) {
  const todos = useAppStore((s) => s.todos)
  const addTodo = useAppStore((s) => s.addTodo)
  const toggleTodo = useAppStore((s) => s.toggleTodo)
  const removeTodo = useAppStore((s) => s.removeTodo)
  const [draft, setDraft] = useState('')

  const list = todos.filter((t) => t.date === dateKey).sort((a, b) => a.createdAt - b.createdAt)

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">To-Do · {dateKey}</h3>
        <span className="text-xs text-muted-foreground">{list.filter((x) => !x.done).length} open</span>
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          addTodo(dateKey, draft)
          setDraft('')
        }}
      >
        <Input
          placeholder="New task…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" size="sm">
          Add
        </Button>
      </form>
      <ul className="max-h-40 space-y-2 overflow-y-auto pr-1 text-sm">
        {list.length === 0 ? (
          <li className="text-muted-foreground">No tasks for this day.</li>
        ) : (
          list.map((t) => (
            <li key={t.id} className="flex items-center gap-2 rounded-md border border-border bg-background/60 px-2 py-1.5">
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggleTodo(t.id)}
                className="h-4 w-4 rounded border-border"
              />
              <span className={cn('min-w-0 flex-1 truncate', t.done && 'text-muted-foreground line-through')}>
                {t.title}
              </span>
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => removeTodo(t.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
