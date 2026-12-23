# Daybook — Interactive To-Do List with LocalStorage

**InternCircle Full Stack Web Development · Project 02**

A clean, responsive To-Do List application built with **HTML5**, **CSS3**, and **Vanilla JavaScript**—featuring persistent browser storage, task filtering, safe DOM rendering, and a minimal editorial interface.

## Features

- **Add tasks** via the Add Task button or by pressing `Enter`
- **Input validation** that rejects empty or whitespace-only entries
- **Complete & undo tasks** with visual completion states
- **Delete individual tasks**
- **Remaining-task counter** that updates automatically
- **Filter views** (`All`, `Active`, `Done`)
- **Clear Completed** action to remove finished tasks in one click
- **LocalStorage persistence** with `try/catch` protection against corrupted data
- **XSS-safe rendering** using `textContent` instead of `innerHTML` for user text
- **Responsive layout** tested across mobile (`360px`), tablet (`768px`), and desktop (`1280px`)

## Project Structure

```text
interncircle-todo/
├── index.html   # Semantic HTML5 markup
├── style.css    # Minimal editorial styling & responsive rules
├── app.js       # Centralized state, LocalStorage, and event delegation
└── README.md    # Project documentation
```

## JavaScript Architecture

- **Centralized state**: All tasks are stored in a single `tasks` array of `{ id, text, done }` objects.
- **Persistence**: `save()` serializes `tasks` with `JSON.stringify()` into `localStorage`; `load()` restores and validates it inside a `try/catch` block on startup.
- **Rendering**: `render()` rebuilds the task list from the `tasks` array and updates the remaining counter and empty state.
- **Event delegation**: A single `click` listener on `<ul id="list">` handles both `toggle` and `delete` actions by matching `data-action` and the task `id`.
