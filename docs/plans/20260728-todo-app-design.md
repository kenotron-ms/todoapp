# Design Document: Todo App

## Goal

A clean, minimal todo list app that runs entirely client-side (no backend server). Todos persist across page reloads using the browser's localStorage.

## Chosen Approach

React + Vite for fast dev/build tooling, no framework-level backend, no database -- state lives in React state and is synced to localStorage on every change, and hydrated from localStorage on load.

## Architecture

- Single-page app scaffolded with Vite's react template.
- App.tsx (or .jsx) holds the top-level todo list state.
- Components: TodoInput (add a new todo), TodoList (renders TodoItem[]), TodoItem (checkbox to toggle complete, text label, delete button).
- A small custom hook (useLocalStorageTodos or similar) encapsulates reading/writing the todos array to localStorage under a fixed key (e.g. 'todos').

## Components

- **TodoInput**: Component for adding a new todo
- **TodoList**: Renders array of TodoItem components
- **TodoItem**: Individual todo with checkbox to toggle complete, text label, and delete button

## Data Flow

- Todo shape: { id: string, text: string, completed: boolean, createdAt: number }.
- On mount, hook reads from localStorage (JSON.parse), falling back to an empty array if missing/invalid.
- Every state change (add/toggle/delete) updates React state, which triggers a useEffect that writes the updated array back to localStorage (JSON.stringify).

## Features (MVP scope only)

1. Add a new todo via a text input + 'Add' button (or Enter key).
2. List all todos, each showing text and a checkbox for completed state.
3. Toggle a todo's completed state (checkbox), which visually strikes through the text.
4. Delete a todo via a delete/remove button per item.
5. Persist todos across page reloads via localStorage.

## Error Handling

Guard localStorage JSON.parse with try/catch, falling back to an empty list on parse failure; ignore empty/whitespace-only input on add.

## Testing/Verification Strategy

No backend, so verification is running the Vite dev server and confirming behavior in a real browser (playwright-cli or manual navigation) -- add a todo, reload the page and confirm it persists, toggle complete, delete an item. Static analysis via eslint/tsc (if TypeScript) as the first-line check.

## Open Questions

None -- scope is intentionally minimal (no due dates, no categories, no editing existing todo text, no backend sync).
