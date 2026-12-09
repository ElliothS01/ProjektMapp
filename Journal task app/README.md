# Journal & Tasks

A clean, minimal journal and todo-list web app built with React, TypeScript, and Vite.

## Run locally

```powershell
npm.cmd install
npm.cmd run dev
```

## Features

- **Journal:** entries with a mood, an energy level, a "one good thing" note, tags and a date (past days allowed). Unsaved writing is kept as a draft. Entries can be edited, deleted (with undo), searched and filtered by mood or tag.
- **Writing prompts:** a new prompt each day, with a button to shuffle to another.
- **Insights:** mood chart for the last 7 or 30 days, mood breakdown, top tags, streak and averages.
- **Tasks:** add, complete, filter and clear tasks, with a progress bar.
- **Light and dark theme**, toggled from the sidebar and remembered between visits.
- **Responsive:** three panes on desktop, an icon rail on tablets, and a slide-out menu with one pane at a time on phones.

Entries and tasks are saved in browser local storage.

## Structure

- `src/App.tsx` – app shell and navigation
- `src/components/` – Sidebar, Journal (with NoteListItem and EntryEditor), Insights (with MoodChart), Todos, Icon
- `src/lib/` – date helpers, mood definitions, writing prompts, theme, localStorage hook and data parsing
- `src/styles.css` – design tokens (type scale, spacing, light/dark colours) at the top, then layout and components
- `src/types.ts` – shared types
