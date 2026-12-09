import { useEffect, useState } from 'react'
import type { Section, Todo } from './types'
import { parseTodos, useStoredState } from './lib/storage'
import { useTheme } from './lib/theme'
import { Icon } from './components/Icon'
import { Insights } from './components/Insights'
import { Journal } from './components/Journal'
import { Sidebar } from './components/Sidebar'
import { Todos } from './components/Todos'

const TITLES: Record<Section, string> = { journal: 'Journal', insights: 'Insights', todos: 'Tasks' }

function App() {
  const [section, setSection] = useStoredState<Section>('journal-section', () => 'journal', (raw) =>
    raw === 'todos' || raw === 'insights' ? raw : 'journal',
  )
  const [todos, setTodos] = useStoredState<Todo[]>('journal-todos', () => [
    { id: 1, text: 'Plan the week', done: false },
    { id: 2, text: 'Take a quiet break', done: true },
  ], parseTodos)
  const [theme, toggleTheme] = useTheme()
  const [navOpen, setNavOpen] = useState(false)
  // Bumped to ask the journal to open a blank entry.
  const [newEntrySignal, setNewEntrySignal] = useState(0)

  useEffect(() => {
    if (!navOpen) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setNavOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navOpen])

  const navigate = (next: Section) => {
    setSection(next)
    setNavOpen(false)
  }

  const newEntry = () => {
    setSection('journal')
    setNewEntrySignal((n) => n + 1)
    setNavOpen(false)
  }

  return (
    <div className={navOpen ? 'app nav-open' : 'app'}>
      <Sidebar
        section={section}
        remainingTodos={todos.filter((t) => !t.done).length}
        theme={theme}
        onNavigate={navigate}
        onNewEntry={newEntry}
        onToggleTheme={toggleTheme}
        onClose={() => setNavOpen(false)}
      />
      <div className="scrim" onClick={() => setNavOpen(false)} aria-hidden />

      <div className="main">
        <header className="mobile-bar">
          <button className="icon-button" aria-label="Open menu" onClick={() => setNavOpen(true)}>
            <Icon name="menu" size={20} />
          </button>
          <span className="mobile-title">{TITLES[section]}</span>
          <button className="icon-button" aria-label="Toggle theme" onClick={toggleTheme}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
          </button>
        </header>

        <main className="main-content">
          {section === 'journal' && <Journal newEntrySignal={newEntrySignal} />}
          {section === 'insights' && <Insights />}
          {section === 'todos' && <Todos todos={todos} setTodos={setTodos} />}
        </main>
      </div>
    </div>
  )
}

export default App
