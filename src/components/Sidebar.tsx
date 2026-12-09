import type { Section } from '../types'
import type { Theme } from '../lib/theme'
import { Icon, type IconName } from './Icon'

const NAV: { id: Section; label: string; icon: IconName }[] = [
  { id: 'journal', label: 'Journal', icon: 'journal' },
  { id: 'insights', label: 'Insights', icon: 'insights' },
  { id: 'todos', label: 'Tasks', icon: 'todo' },
]

type Props = {
  section: Section
  remainingTodos: number
  theme: Theme
  onNavigate: (section: Section) => void
  onNewEntry: () => void
  onToggleTheme: () => void
  onClose: () => void
}

export function Sidebar({ section, remainingTodos, theme, onNavigate, onNewEntry, onToggleTheme, onClose }: Props) {
  return (
    <aside className="sidebar" aria-label="Sidebar">
      <div className="sidebar-brand">
        <span className="logo" aria-hidden>J</span>
        <span className="label brand-name">Journals</span>
        <button className="icon-button sidebar-close" aria-label="Close menu" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>

      <button className="new-button" onClick={onNewEntry} title="New entry">
        <Icon name="plus" />
        <span className="label">New entry</span>
      </button>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {NAV.map((item) => (
          <button
            key={item.id}
            className={section === item.id ? 'nav-item active' : 'nav-item'}
            aria-current={section === item.id ? 'page' : undefined}
            title={item.label}
            onClick={() => onNavigate(item.id)}
          >
            <Icon name={item.icon} />
            <span className="label">{item.label}</span>
            {item.id === 'todos' && remainingTodos > 0 && (
              <span className="nav-count" aria-label={`${remainingTodos} open`}>{remainingTodos}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="nav-item" onClick={onToggleTheme} title="Toggle theme">
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          <span className="label">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </div>
    </aside>
  )
}
