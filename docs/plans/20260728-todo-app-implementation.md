# Implementation Plan: Todo App

## Goal

Build a client-side todo list app with React + Vite that persists todos to localStorage. Users can add, toggle completion, and delete todos. All changes persist across page reloads.

## Architecture

- **Frontend**: React 18 + Vite (react template)
- **State Management**: React useState + custom hook for localStorage sync
- **Styling**: Minimal inline styles (no external CSS framework needed for MVP)
- **Build Tool**: Vite with default config
- **No backend**: Pure client-side, localStorage as persistence layer

## Tech Stack

- React 18.x
- Vite 5.x
- TypeScript (for type safety)
- localStorage API (native browser)

## Verification Approach

Following the verification hierarchy:

1. **Static Analysis** (always first): `npm run build` (runs tsc + eslint via Vite)
2. **Run the code**: `npm run dev` + browser navigation to http://localhost:5173
3. **Browser verification**: Manual interaction to confirm:
   - Add todo → appears in list
   - Toggle checkbox → text strikes through
   - Delete todo → removes from list
   - Reload page → todos persist
   - Invalid localStorage data → graceful fallback to empty list

**No unit tests required**: This is a UI application where the verification method is "does it work in the browser?" Unit tests that mock localStorage and React state prove nothing about whether the product actually works.

---

## Task 1: Initialize Vite React TypeScript Project

**Goal**: Scaffold the base project structure with Vite's React TypeScript template.

### Files
- `package.json` (created)
- `vite.config.ts` (created)
- `tsconfig.json` (created)
- `src/main.tsx` (created)
- `src/App.tsx` (created)
- `index.html` (created)

### Implementation

```bash
npm create vite@latest . -- --template react-ts
```

Accept defaults, which creates:
- Standard Vite React TypeScript project structure
- ESLint configuration
- TypeScript configuration
- Hot module reloading setup

### Static Analysis

```bash
npm install && npm run build
```

**Expected output**: Clean build with no TypeScript errors, no ESLint errors.

### Verification

```bash
npm run dev
```

Then navigate to http://localhost:5173 in browser.

**Expected output**: 
- Dev server starts on port 5173
- Browser shows default Vite + React welcome page
- No console errors

### Commit

```
git add -A
git commit -m "feat: initialize Vite React TypeScript project"
```

---

## Task 2: Create Todo Type and useLocalStorageTodos Hook

**Goal**: Define the Todo data structure and implement the custom hook that syncs todos with localStorage.

### Files
- `src/types.ts` (new)
- `src/hooks/useLocalStorageTodos.ts` (new)

### Implementation

**src/types.ts**:
```typescript
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}
```

**src/hooks/useLocalStorageTodos.ts**:
```typescript
import { useState, useEffect } from 'react';
import type { Todo } from '../types';

const STORAGE_KEY = 'todos';

function loadTodosFromStorage(): Todo[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // Invalid JSON or other error - return empty array
    return [];
  }
}

function saveTodosToStorage(todos: Todo[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch {
    // Storage quota exceeded or other error - silently fail
    console.error('Failed to save todos to localStorage');
  }
}

export function useLocalStorageTodos() {
  const [todos, setTodos] = useState<Todo[]>(loadTodosFromStorage);

  useEffect(() => {
    saveTodosToStorage(todos);
  }, [todos]);

  const addTodo = (text: string) => {
    const trimmedText = text.trim();
    if (!trimmedText) return;

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: trimmedText,
      completed: false,
      createdAt: Date.now(),
    };

    setTodos((prev) => [...prev, newTodo]);
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  return { todos, addTodo, toggleTodo, deleteTodo };
}
```

### Static Analysis

```bash
npm run build
```

**Expected output**: Clean build, no TypeScript errors (types correctly inferred, no unused variables).

### Verification

Types are correct, hook will be verified when integrated into components in next tasks.

### Commit

```
git add src/types.ts src/hooks/
git commit -m "feat: add Todo type and useLocalStorageTodos hook"
```

---

## Task 3: Create TodoInput Component

**Goal**: Build the input component for adding new todos.

### Files
- `src/components/TodoInput.tsx` (new)

### Implementation

**src/components/TodoInput.tsx**:
```typescript
import { useState, FormEvent } from 'react';

interface TodoInputProps {
  onAdd: (text: string) => void;
}

export function TodoInput({ onAdd }: TodoInputProps) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAdd(inputValue);
    setInputValue('');
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '20px' }}>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="What needs to be done?"
        style={{
          padding: '10px',
          fontSize: '16px',
          width: '300px',
          marginRight: '10px',
        }}
      />
      <button
        type="submit"
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          cursor: 'pointer',
        }}
      >
        Add
      </button>
    </form>
  );
}
```

### Static Analysis

```bash
npm run build
```

**Expected output**: Clean build, no TypeScript errors, no unused variables.

### Verification

Component will be verified when integrated into App in Task 5.

### Commit

```
git add src/components/TodoInput.tsx
git commit -m "feat: add TodoInput component"
```

---

## Task 4: Create TodoItem and TodoList Components

**Goal**: Build the list rendering components for displaying todos.

### Files
- `src/components/TodoItem.tsx` (new)
- `src/components/TodoList.tsx` (new)

### Implementation

**src/components/TodoItem.tsx**:
```typescript
import type { Todo } from '../types';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '10px',
        borderBottom: '1px solid #eee',
      }}
    >
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        style={{ marginRight: '10px', cursor: 'pointer' }}
      />
      <span
        style={{
          flex: 1,
          textDecoration: todo.completed ? 'line-through' : 'none',
          color: todo.completed ? '#888' : '#000',
        }}
      >
        {todo.text}
      </span>
      <button
        onClick={() => onDelete(todo.id)}
        style={{
          padding: '5px 10px',
          cursor: 'pointer',
          backgroundColor: '#ff4444',
          color: 'white',
          border: 'none',
          borderRadius: '3px',
        }}
      >
        Delete
      </button>
    </li>
  );
}
```

**src/components/TodoList.tsx**:
```typescript
import type { Todo } from '../types';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TodoList({ todos, onToggle, onDelete }: TodoListProps) {
  if (todos.length === 0) {
    return (
      <p style={{ color: '#888', fontStyle: 'italic' }}>
        No todos yet. Add one above!
      </p>
    );
  }

  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
```

### Static Analysis

```bash
npm run build
```

**Expected output**: Clean build, no TypeScript errors, correct prop types.

### Verification

Components will be verified when integrated into App in Task 5.

### Commit

```
git add src/components/TodoItem.tsx src/components/TodoList.tsx
git commit -m "feat: add TodoItem and TodoList components"
```

---

## Task 5: Integrate Components into App

**Goal**: Wire up all components in App.tsx and complete the application.

### Files
- `src/App.tsx` (modify)
- `src/App.css` (delete - not needed)

### Implementation

**src/App.tsx**:
```typescript
import { useLocalStorageTodos } from './hooks/useLocalStorageTodos';
import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';

function App() {
  const { todos, addTodo, toggleTodo, deleteTodo } = useLocalStorageTodos();

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>
        Todo App
      </h1>
      <TodoInput onAdd={addTodo} />
      <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
      <div style={{ marginTop: '20px', textAlign: 'center', color: '#888' }}>
        {todos.length} {todos.length === 1 ? 'item' : 'items'} total
      </div>
    </div>
  );
}

export default App;
```

Delete unused CSS file:
```bash
rm src/App.css
```

Update `src/main.tsx` to remove CSS import if present:
```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

### Static Analysis

```bash
npm run build
```

**Expected output**: Clean build with no errors or warnings.

### Verification

```bash
npm run dev
```

Navigate to http://localhost:5173 and perform the following verification steps:

1. **Add todo**: Type "Buy milk" in input, click Add
   - **Expected**: Todo appears in list below with unchecked checkbox
   
2. **Add empty todo**: Leave input blank, click Add
   - **Expected**: Nothing happens (empty input ignored)
   
3. **Toggle completion**: Click checkbox next to "Buy milk"
   - **Expected**: Text strikes through and turns gray
   
4. **Add second todo**: Add "Walk dog"
   - **Expected**: Appears in list, counter shows "2 items total"
   
5. **Delete todo**: Click Delete button on "Buy milk"
   - **Expected**: Todo removed, counter shows "1 item total"
   
6. **Persistence test**: Refresh the page (F5 or Cmd+R)
   - **Expected**: "Walk dog" still appears in list (localStorage working)
   
7. **Test localStorage corruption**: Open DevTools Console, run:
   ```javascript
   localStorage.setItem('todos', 'invalid json{{{')
   ```
   Then refresh page.
   - **Expected**: App loads with empty list (graceful error handling)

8. **Console check**: No errors in browser console throughout all interactions

### Commit

```
git add src/App.tsx src/main.tsx
git commit -m "feat: integrate all components into App"
```

---

## Task 6: Clean Up Default Vite Boilerplate

**Goal**: Remove unused default Vite assets and clean up index.css for a minimal look.

### Files
- `src/index.css` (modify)
- `src/assets/` (delete)
- `public/vite.svg` (delete if exists)

### Implementation

**src/index.css**:
```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: #f5f5f5;
}

#root {
  min-height: 100vh;
}
```

Remove unused assets:
```bash
rm -rf src/assets
rm -f public/vite.svg
```

### Static Analysis

```bash
npm run build
```

**Expected output**: Clean build, no errors.

### Verification

```bash
npm run dev
```

Navigate to http://localhost:5173

**Expected output**:
- Clean, minimal UI with gray background
- No broken image references
- No console errors
- All todo functionality still works (add, toggle, delete, persist)

### Commit

```
git add src/index.css
git add -u  # Capture deletions
git commit -m "chore: clean up default Vite boilerplate"
```

---

## Task 7: Add Production Build Verification

**Goal**: Verify the production build works correctly.

### Files
- `dist/` (generated)

### Implementation

No code changes needed - just verification.

### Static Analysis

```bash
npm run build
```

**Expected output**: 
- Build completes successfully
- Output shows gzipped bundle sizes
- No warnings or errors

### Verification

```bash
npm run preview
```

Navigate to http://localhost:4173 (or the port shown in terminal)

**Expected output**:
- Production build serves correctly
- All functionality works identically to dev mode:
  - Add todos
  - Toggle completion
  - Delete todos
  - Refresh page → todos persist
- No console errors
- Fast load time (check Network tab - main JS bundle < 200KB)

### Commit

No commit needed (dist/ should be in .gitignore).

---

## Final Verification Checklist

Run through this complete end-to-end verification:

1. **Fresh install**: 
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   npm run dev
   ```

2. **Static analysis**: `npm run build` → clean

3. **Functionality**:
   - [ ] Add multiple todos
   - [ ] Toggle completion on/off multiple times
   - [ ] Delete todos
   - [ ] Empty input ignored
   - [ ] Refresh page → all todos persist
   - [ ] Counter updates correctly
   - [ ] No console errors

4. **Edge cases**:
   - [ ] Add todo with leading/trailing whitespace → trimmed
   - [ ] Corrupt localStorage → graceful fallback
   - [ ] Empty state message shows when no todos

5. **Production build**: `npm run build && npm run preview` → all functionality works

---

## Summary

Total tasks: 7  
Estimated time: 20-30 minutes  
Lines of code: ~250 (excluding config)

**Verification strategy**: No unit tests. Every task uses static analysis first (tsc + eslint via Vite build), then verification is running the actual application in a browser and confirming it works. This is the appropriate verification method for a UI application where "does it work?" means "does it work in the browser?"

**Key verification points**:
- TypeScript compilation catches type errors
- Browser interaction proves functionality
- localStorage persistence verified by page reload
- Error handling verified by corrupting localStorage
- Production build verified by serving and testing

This follows the verification hierarchy: (1) static analysis always, (2) run the code directly (dev server), (3) browser verification for UI changes.
