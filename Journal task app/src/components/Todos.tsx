import { useState, type FormEvent } from 'react'
import type { Todo } from '../types'
import { longDate } from '../lib/dates'
import { Icon } from './Icon'

type Filter = 'all' | 'active' | 'done'
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'done', label: 'Done' },
]

type Props = {
  todos: Todo[]
  setTodos: (update: (current: Todo[]) => Todo[]) => void
}

export function Todos({ todos, setTodos }: Props) {
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const done = todos.filter((t) => t.done).length
  const progress = todos.length ? Math.round((done / todos.length) * 100) : 0
  const visible = todos.filter((t) => (filter === 'all' ? true : filter === 'done' ? t.done : !t.done))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    setTodos((current) => [...current, { id: Date.now(), text: text.trim(), done: false }])
    setText('')
  }

  return (
    <div className="page narrow">
      <header className="page-header">
        <div>
          <p className="page-eyebrow">{longDate()}</p>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">
            {todos.length === 0 ? 'Nothing planned yet.' : `${done} of ${todos.length} completed`}
          </p>
        </div>
        {todos.length > 0 && <span className="progress-badge">{progress}%</span>}
      </header>

      {todos.length > 0 && (
        <div className="progress-track" role="progressbar" aria-label="Tasks completed" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      )}

      <form className="add-task" onSubmit={submit}>
        <Icon name="plus" />
        <input aria-label="New task" placeholder="Add a task" value={text} onChange={(event) => setText(event.target.value)} />
        <button className="button primary" type="submit" disabled={!text.trim()}>Add</button>
      </form>

      {todos.length > 0 && (
        <div className="task-toolbar">
          <div className="segmented" role="group" aria-label="Show tasks">
            {FILTERS.map((f) => (
              <button key={f.id} className={filter === f.id ? 'active' : ''} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
          {done > 0 && (
            <button className="text-button" onClick={() => setTodos((current) => current.filter((t) => !t.done))}>
              Clear completed
            </button>
          )}
        </div>
      )}

      <div className="card task-list">
        {visible.length === 0 ? (
          <div className="list-empty">
            <Icon name="todo" size={28} />
            <p>{todos.length === 0 ? 'Your list is empty.' : filter === 'done' ? 'Nothing completed yet.' : 'All done. Nice work!'}</p>
            {todos.length === 0 && <span>Add a task above to get started.</span>}
          </div>
        ) : visible.map((todo) => (
          <div className={todo.done ? 'task done' : 'task'} key={todo.id}>
            <label className="task-label">
              <input
                type="checkbox"
                checked={todo.done}
                onChange={() => setTodos((current) => current.map((t) => (t.id === todo.id ? { ...t, done: !t.done } : t)))}
              />
              <span className="checkbox"><Icon name="check" size={13} /></span>
              <span className="task-text">{todo.text}</span>
            </label>
            <button
              className="icon-button danger task-delete"
              aria-label={`Delete task: ${todo.text}`}
              onClick={() => setTodos((current) => current.filter((t) => t.id !== todo.id))}
            >
              <Icon name="trash" size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
