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

---

## FAILURE REMEDIATION TASKS

The following tasks address critical failures identified in .resolve/verify/verdict.json:

### Task 8: Implement Todo Type Definition (Missing Core Types)

**Issue**: CRITICAL - src/types.ts does not exist. Zero implementation of Todo interface specification.

**Evidence**: File system check confirms missing src/types.ts file required by Task 2 specification.

**Implementation**: Create src/types.ts with Todo interface exactly as specified in Task 2.

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds with no errors, Todo type is properly exported.

**Verification**:
```bash
grep -r "export interface Todo" src/types.ts && npm run build
```

**Expected**: File contains exact interface definition and builds without TypeScript errors.

---

### Task 9: Implement useLocalStorageTodos Hook (Missing State Management)

**Issue**: CRITICAL - src/hooks/useLocalStorageTodos.ts does not exist. Zero implementation of localStorage persistence layer.

**Evidence**: File system check confirms missing src/hooks/ directory and hook file required by Task 2 specification.

**Implementation**: Create src/hooks/useLocalStorageTodos.ts with exact implementation from Task 2 specification including loadTodosFromStorage, saveTodosToStorage, and hook with addTodo, toggleTodo, deleteTodo functions.

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, hook exports are properly typed, no unused variables.

**Verification**:
```bash
test -f src/hooks/useLocalStorageTodos.ts && grep -q "export function useLocalStorageTodos" src/hooks/useLocalStorageTodos.ts && npm run build
```

**Expected**: Hook file exists with proper exports and compiles without errors.

---

### Task 10: Implement TodoInput Component (Missing User Input Interface)

**Issue**: CRITICAL - src/components/TodoInput.tsx does not exist. Zero implementation of todo creation interface.

**Evidence**: File system check confirms missing src/components/ directory and TodoInput component required by Task 3 specification.

**Implementation**: Create src/components/TodoInput.tsx with exact implementation from Task 3 specification including form submission, input state, and onAdd callback.

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, component props properly typed, no React warnings.

**Verification**:
```bash
test -f src/components/TodoInput.tsx && grep -q "export function TodoInput" src/components/TodoInput.tsx && npm run build
```

**Expected**: Component file exists with proper exports and compiles without errors.

---

### Task 11: Implement TodoItem Component (Missing List Item Rendering)

**Issue**: CRITICAL - src/components/TodoItem.tsx does not exist. Zero implementation of individual todo display.

**Evidence**: File system check confirms missing TodoItem component required by Task 4 specification.

**Implementation**: Create src/components/TodoItem.tsx with exact implementation from Task 4 specification including checkbox, text display with strikethrough, and delete button.

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, props properly typed, Todo type imported correctly.

**Verification**:
```bash
test -f src/components/TodoItem.tsx && grep -q "export function TodoItem" src/components/TodoItem.tsx && npm run build
```

**Expected**: Component file exists with proper exports and compiles without errors.

---

### Task 12: Implement TodoList Component (Missing List Container)

**Issue**: CRITICAL - src/components/TodoList.tsx does not exist. Zero implementation of todo list rendering.

**Evidence**: File system check confirms missing TodoList component required by Task 4 specification.

**Implementation**: Create src/components/TodoList.tsx with exact implementation from Task 4 specification including empty state message and TodoItem mapping.

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, TodoItem import resolves, props properly typed.

**Verification**:
```bash
test -f src/components/TodoList.tsx && grep -q "export function TodoList" src/components/TodoList.tsx && npm run build
```

**Expected**: Component file exists with proper exports and compiles without errors.

---

### Task 13: Replace App.tsx with Todo App Implementation (Wrong Application)

**Issue**: CRITICAL - src/App.tsx contains default Vite counter demo, not todo app. User sees Vite welcome page instead of todo functionality.

**Evidence**: Current App.tsx imports react.svg/vite.svg/hero.png and renders counter button, not todo components.

**Implementation**: Replace entire src/App.tsx content with exact implementation from Task 5 specification integrating useLocalStorageTodos hook and all todo components.

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, all imports resolve, no unused variables.

**Verification**:
```bash
grep -q "useLocalStorageTodos" src/App.tsx && grep -q "TodoInput" src/App.tsx && grep -q "TodoList" src/App.tsx && npm run build
```

**Expected**: App.tsx imports and uses all todo components, builds without errors.

---

### Task 14: Delete Unused Vite Boilerplate Assets (Incomplete Cleanup)

**Issue**: CRITICAL - src/assets/ directory still contains default Vite boilerplate (react.svg, vite.svg, hero.png). Task 6 cleanup was not performed.

**Evidence**: File system check confirms src/assets/ directory exists with boilerplate files that should have been deleted.

**Implementation**: Execute cleanup commands from Task 6 specification:
```bash
rm -rf src/assets
rm -f public/vite.svg
```

**Static Analysis**:
```bash
npm run build
```

**Expected**: Build succeeds with no broken import references to deleted assets.

**Verification**:
```bash
test ! -d src/assets && test ! -f public/vite.svg && npm run build
```

**Expected**: Assets deleted, no directory exists, build completes without errors.

---

### Task 15: Delete src/App.css (Unused Stylesheet)

**Issue**: CRITICAL - src/App.css still exists. Task 5 specifies deletion of this unused file.

**Evidence**: File system check confirms src/App.css exists but is not used in todo app implementation.

**Implementation**: Delete src/App.css as specified in Task 5:
```bash
rm src/App.css
```

**Static Analysis**:
```bash
npm run build
```

**Expected**: Build succeeds with no import errors for deleted CSS file.

**Verification**:
```bash
test ! -f src/App.css && ! grep -r "App.css" src/ && npm run build
```

**Expected**: File deleted, no remaining imports reference it, build completes without errors.

---

### Task 16: Execute Real Browser Verification (No Execution Testing Performed)

**Issue**: CRITICAL - No real execution verification was performed. The spec requires manual browser testing of all todo operations.

**Evidence**: Verdict shows zero browser verification, no localStorage testing, no visual confirmation of todo functionality.

**Implementation**: Start dev server and perform complete browser verification sequence from Task 5 specification.

**Static Analysis**:
```bash
npm run build
```

**Expected**: Clean build before starting dev server.

**Verification**:
```bash
npm run dev
```

Then manually execute ALL verification steps from Task 5 in browser at http://localhost:5173:

1. Add todo "Buy milk" → appears in list with unchecked checkbox
2. Add empty todo → nothing happens (validation working)
3. Toggle checkbox on "Buy milk" → text strikes through and turns gray
4. Add second todo "Walk dog" → counter shows "2 items total"
5. Delete "Buy milk" → removed from list, counter shows "1 item total"
6. Refresh page (F5) → "Walk dog" persists (localStorage working)
7. Open DevTools Console, run: `localStorage.setItem('todos', 'invalid json{{{')` then refresh → app loads empty list (error handling working)
8. Check browser console → no errors throughout all interactions

**Expected**: ALL 8 verification steps pass with expected behavior exactly as specified.

---

### Task 17: Execute Production Build Verification (Incomplete Testing)

**Issue**: CRITICAL - Production build was never verified per Task 7 specification. Only dev build was tested.

**Evidence**: Verdict shows only `npm run build` was executed, but `npm run preview` verification was never performed.

**Implementation**: Execute complete Task 7 verification sequence.

**Static Analysis**:
```bash
npm run build
```

**Expected**: Production build completes with bundle size output, no warnings or errors.

**Verification**:
```bash
npm run preview
```

Then navigate to http://localhost:4173 and verify:
- Production build serves correctly
- Add todos functionality works
- Toggle completion functionality works
- Delete todos functionality works
- Refresh page → todos persist in production build
- No console errors in production build
- Network tab shows main JS bundle < 200KB

**Expected**: ALL production functionality works identically to dev mode, no console errors, acceptable bundle size.

---

## VERDICT-DRIVEN REMEDIATION TASKS

The following tasks address failures identified in .resolve/verify/verdict.json (28.6% completion - only Tasks 1-2 done, Tasks 3-7 missing):

### Task 18: Create TodoInput Component File

**Issue**: MISSING Task 3 - src/components/TodoInput.tsx does not exist. No input component for adding todos.

**Evidence**: Verdict line 13 - "MISSING Task 3: src/components/TodoInput.tsx does not exist - no input component for adding todos"

**Implementation**: Create src/components/TodoInput.tsx with exact code from Task 3 specification (lines 208-252).

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, no unused variables, TodoInputProps interface properly typed.

**Verification**:
```bash
test -f src/components/TodoInput.tsx && grep -q "export function TodoInput" src/components/TodoInput.tsx && grep -q "interface TodoInputProps" src/components/TodoInput.tsx && npm run build
```

**Expected**: File exists, exports TodoInput function, defines TodoInputProps interface, builds without TypeScript errors.

---

### Task 19: Create TodoItem Component File

**Issue**: MISSING Task 4 - src/components/TodoItem.tsx does not exist. No component for rendering individual todos.

**Evidence**: Verdict line 14 - "MISSING Task 4: src/components/TodoItem.tsx does not exist - no component for rendering individual todos"

**Implementation**: Create src/components/TodoItem.tsx with exact code from Task 4 specification (lines 285-336).

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, Todo type import resolves, TodoItemProps properly typed.

**Verification**:
```bash
test -f src/components/TodoItem.tsx && grep -q "export function TodoItem" src/components/TodoItem.tsx && grep -q "import type { Todo }" src/components/TodoItem.tsx && npm run build
```

**Expected**: File exists, exports TodoItem function, imports Todo type, builds without TypeScript errors.

---

### Task 20: Create TodoList Component File

**Issue**: MISSING Task 4 - src/components/TodoList.tsx does not exist. No component for rendering todo list.

**Evidence**: Verdict line 15 - "MISSING Task 4: src/components/TodoList.tsx does not exist - no component for rendering todo list"

**Implementation**: Create src/components/TodoList.tsx with exact code from Task 4 specification (lines 338-371).

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, TodoItem import resolves, TodoListProps properly typed.

**Verification**:
```bash
test -f src/components/TodoList.tsx && grep -q "export function TodoList" src/components/TodoList.tsx && grep -q "import { TodoItem }" src/components/TodoList.tsx && npm run build
```

**Expected**: File exists, exports TodoList function, imports TodoItem component, builds without TypeScript errors.

---

### Task 21: Replace App.tsx with Todo App Integration

**Issue**: MISSING Task 5 - src/App.tsx still contains default Vite counter demo (line 29: 'Count is {count}'), not todo app integration.

**Evidence**: Verdict lines 16, 43-44 - "App.tsx does not use useLocalStorageTodos hook", "Code runs but displays wrong application (Vite demo instead of todo app)"

**Implementation**: Replace entire src/App.tsx content with exact code from Task 5 specification (lines 405-428).

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, all imports (useLocalStorageTodos, TodoInput, TodoList) resolve correctly.

**Verification**:
```bash
grep -q "import { useLocalStorageTodos }" src/App.tsx && grep -q "import { TodoInput }" src/App.tsx && grep -q "import { TodoList }" src/App.tsx && grep -q "Todo App" src/App.tsx && ! grep -q "Count is" src/App.tsx && npm run build
```

**Expected**: App.tsx imports all todo components and hook, contains "Todo App" heading, does NOT contain "Count is" text, builds without errors.

---

### Task 22: Delete src/App.css File

**Issue**: MISSING Task 6 - src/App.css still exists (should be deleted per spec).

**Evidence**: Verdict line 17 - "MISSING Task 6: src/App.css still exists (should be deleted per spec)"

**Implementation**: Delete src/App.css file as specified in Task 5 (line 432).

**Static Analysis**:
```bash
npm run build
```

**Expected**: Build succeeds with no import errors referencing deleted App.css.

**Verification**:
```bash
test ! -f src/App.css && ! grep -r "App.css" src/ && npm run build
```

**Expected**: src/App.css does not exist, no source files import it, build completes without errors.

---

### Task 23: Delete src/assets Directory

**Issue**: MISSING Task 6 - src/assets/ directory still contains boilerplate files (react.svg, vite.svg, hero.png - should be deleted per spec).

**Evidence**: Verdict lines 18, 76 - "src/assets/ directory still contains boilerplate files", "src/assets/: STILL PRESENT - contains 3 boilerplate files"

**Implementation**: Delete entire src/assets directory as specified in Task 6 (line 535).

**Static Analysis**:
```bash
npm run build
```

**Expected**: Build succeeds with no broken imports to deleted asset files.

**Verification**:
```bash
test ! -d src/assets && ! grep -r "assets/" src/ && npm run build
```

**Expected**: src/assets directory does not exist, no source files reference assets/, build completes without errors.

---

### Task 24: Verify Todo App Functionality in Browser

**Issue**: MISSING Task 7 - No browser verification performed. Cannot test adding todos, toggling, deleting, or persistence.

**Evidence**: Verdict lines 40-44 - "Browser verification IMPOSSIBLE: No TodoInput component exists", "No TodoList component exists", "App.tsx does not use useLocalStorageTodos hook"

**Implementation**: Start dev server and execute complete browser verification sequence from Task 5 specification (lines 463-491).

**Static Analysis**:
```bash
npm run build
```

**Expected**: Clean build before starting dev server, no TypeScript errors.

**Verification**:
```bash
npm run dev
```

Then navigate to http://localhost:5173 and manually verify ALL 8 steps:

1. Add todo "Buy milk" → appears in list with unchecked checkbox
2. Add empty todo (blank input) → nothing happens (validation working)
3. Toggle checkbox on "Buy milk" → text strikes through and turns gray
4. Add second todo "Walk dog" → counter shows "2 items total"
5. Delete "Buy milk" → removed from list, counter shows "1 item total"
6. Refresh page (F5) → "Walk dog" still appears (localStorage persistence working)
7. Open DevTools Console, run: `localStorage.setItem('todos', 'invalid json{{{')` then refresh → app loads with empty list (error handling working)
8. Check browser console → no errors throughout all interactions

**Expected**: ALL 8 verification steps pass exactly as specified, todo app fully functional.

---

### Task 25: Verify Production Build with Preview Server

**Issue**: MISSING Task 7 - No production build verification performed. Only static analysis (npm run build) was done.

**Evidence**: Verdict lines 19, 69 - "MISSING Task 7: No production verification performed", "npm run preview verification was never performed"

**Implementation**: Execute complete Task 7 verification sequence (lines 595-610).

**Static Analysis**:
```bash
npm run build
```

**Expected**: Production build completes successfully, shows gzipped bundle sizes, no warnings or errors.

**Verification**:
```bash
npm run preview
```

Then navigate to http://localhost:4173 and verify:

- Production build serves correctly
- Add todos functionality works
- Toggle completion functionality works
- Delete todos functionality works
- Refresh page → todos persist in production build
- No console errors in production build
- Open Network tab → verify main JS bundle < 200KB

**Expected**: ALL production functionality works identically to dev mode, no console errors, acceptable bundle size.

---

## CRITICAL REMEDIATION TASKS FROM VERDICT ANALYSIS

The following tasks address the 57.1% incomplete work identified in .resolve/verify/verdict.json. Tasks 1-3 were completed correctly (scaffold, types/hook, TodoInput). Tasks 4-7 remain incomplete, resulting in a non-functional application.

### Task 26: Create TodoItem Component (MISSING - Critical UI Component)

**Issue**: CRITICAL - src/components/TodoItem.tsx does not exist. Cannot render individual todos with checkbox, strikethrough, or delete button.

**Evidence**: Verdict finding line 14: "MISSING Task 4: src/components/TodoItem.tsx does not exist - no component for rendering individual todos with checkbox, strikethrough, and delete button"

**Implementation**: Create src/components/TodoItem.tsx with exact code from Task 4 specification lines 285-336.

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, Todo type import resolves, TodoItemProps interface properly typed, no unused variables.

**Verification**:
```bash
test -f src/components/TodoItem.tsx && grep -q "export function TodoItem" src/components/TodoItem.tsx && grep -q "interface TodoItemProps" src/components/TodoItem.tsx && grep -q "import type { Todo }" src/components/TodoItem.tsx && npm run build
```

**Expected**: File exists at src/components/TodoItem.tsx, exports TodoItem function, defines TodoItemProps interface with todo/onToggle/onDelete props, imports Todo type from ../types, builds without TypeScript errors.

---

### Task 27: Create TodoList Component (MISSING - Critical UI Component)

**Issue**: CRITICAL - src/components/TodoList.tsx does not exist. Cannot render todo list or show empty state message.

**Evidence**: Verdict finding line 15: "MISSING Task 4: src/components/TodoList.tsx does not exist - no component for rendering todo list with empty state"

**Implementation**: Create src/components/TodoList.tsx with exact code from Task 4 specification lines 338-371.

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, TodoItem import resolves, TodoListProps interface properly typed, array mapping correctly typed.

**Verification**:
```bash
test -f src/components/TodoList.tsx && grep -q "export function TodoList" src/components/TodoList.tsx && grep -q "interface TodoListProps" src/components/TodoList.tsx && grep -q "import { TodoItem }" src/components/TodoList.tsx && npm run build
```

**Expected**: File exists at src/components/TodoList.tsx, exports TodoList function, defines TodoListProps interface with todos/onToggle/onDelete props, imports TodoItem component, builds without TypeScript errors.

---

### Task 28: Replace App.tsx with Todo App Integration (WRONG APPLICATION)

**Issue**: CRITICAL - src/App.tsx contains Vite counter demo (line 29: 'Count is {count}'). User sees Vite welcome page instead of todo app.

**Evidence**: Verdict finding line 16: "MISSING Task 5: src/App.tsx still contains default Vite counter demo, not todo app integration - does NOT import or use useLocalStorageTodos, TodoInput, or TodoList"

**Implementation**: REPLACE entire src/App.tsx content with exact code from Task 5 specification lines 405-428. Import and use useLocalStorageTodos hook, TodoInput component, TodoList component.

**Static Analysis**:
```bash
npm run build
```

**Expected**: TypeScript compilation succeeds, all imports resolve (useLocalStorageTodos from ./hooks/useLocalStorageTodos, TodoInput from ./components/TodoInput, TodoList from ./components/TodoList), no unused variables.

**Verification**:
```bash
grep -q "import { useLocalStorageTodos }" src/App.tsx && grep -q "import { TodoInput }" src/App.tsx && grep -q "import { TodoList }" src/App.tsx && grep -q "Todo App" src/App.tsx && ! grep -q "Count is" src/App.tsx && ! grep -q "react.svg" src/App.tsx && npm run build
```

**Expected**: App.tsx imports useLocalStorageTodos hook, imports TodoInput and TodoList components, contains "Todo App" heading, does NOT contain "Count is" text or react.svg imports, builds without TypeScript errors.

---

### Task 29: Delete src/App.css (INCOMPLETE CLEANUP)

**Issue**: CRITICAL - src/App.css still exists. Task 5 specification line 432 requires deletion.

**Evidence**: Verdict finding line 17: "MISSING Task 6: src/App.css still exists (should be deleted per Task 5 spec line 432)"

**Implementation**: Delete src/App.css file:
```bash
rm src/App.css
```

**Static Analysis**:
```bash
npm run build
```

**Expected**: Build succeeds with no import errors referencing deleted App.css file.

**Verification**:
```bash
test ! -f src/App.css && ! grep -r "App.css" src/ && npm run build
```

**Expected**: src/App.css file does not exist, no source files import or reference App.css, build completes without errors.

---

### Task 30: Delete src/assets Directory (INCOMPLETE CLEANUP)

**Issue**: CRITICAL - src/assets/ directory still contains boilerplate files (react.svg 4.1KB, vite.svg 8.7KB, hero.png 13KB). Task 6 specification line 535 requires deletion.

**Evidence**: Verdict finding lines 18, 83: "MISSING Task 6: src/assets/ directory still contains boilerplate files", "src/assets/: STILL PRESENT - contains 3 files (react.svg 4.1KB, vite.svg 8.7KB, hero.png 13KB)"

**Implementation**: Delete entire src/assets directory and public/vite.svg:
```bash
rm -rf src/assets
rm -f public/vite.svg
```

**Static Analysis**:
```bash
npm run build
```

**Expected**: Build succeeds with no broken imports to deleted asset files.

**Verification**:
```bash
test ! -d src/assets && test ! -f public/vite.svg && ! grep -r "assets/" src/ && npm run build
```

**Expected**: src/assets directory does not exist, public/vite.svg does not exist, no source files reference assets/ paths, build completes without errors.

---

### Task 31: Execute Complete Browser Verification (NO REAL EXECUTION TESTING)

**Issue**: CRITICAL - No browser verification performed. Static analysis passes but real execution verification impossible because UI components were not integrated.

**Evidence**: Verdict finding lines 36-49: "real_execution severity critical: No real execution verification performed - application is non-functional", "Browser verification NOT PERFORMED: No TodoItem component exists", "User experience FAIL: Running npm run dev shows Vite counter demo, NOT Todo App"

**Implementation**: Start dev server and execute ALL 8 verification steps from Task 5 specification lines 463-491.

**Static Analysis**:
```bash
npm run build
```

**Expected**: Clean build with no TypeScript errors before starting dev server.

**Verification**:
```bash
npm run dev
```

Then navigate to http://localhost:5173 and manually execute ALL 8 verification steps:

1. **Add todo**: Type "Buy milk" in input, click Add → Todo appears in list with unchecked checkbox
2. **Empty input validation**: Leave input blank, click Add → Nothing happens (empty input ignored)
3. **Toggle completion**: Click checkbox next to "Buy milk" → Text strikes through and turns gray
4. **Add second todo**: Type "Walk dog", click Add → Appears in list, counter shows "2 items total"
5. **Delete todo**: Click Delete button on "Buy milk" → Todo removed from list, counter shows "1 item total"
6. **Persistence test**: Refresh page (F5 or Cmd+R) → "Walk dog" still appears in list (localStorage working)
7. **localStorage corruption test**: Open DevTools Console, run `localStorage.setItem('todos', 'invalid json{{{')` then refresh page → App loads with empty list (graceful error handling)
8. **Console check**: No errors in browser console throughout all interactions

**Expected**: ALL 8 verification steps pass with exact expected behavior. User sees "Todo App" heading, can add/toggle/delete todos, todos persist across reload, localStorage corruption handled gracefully, zero console errors.

---

### Task 32: Execute Production Build Verification (NO PRODUCTION TESTING)

**Issue**: CRITICAL - Production build verification never performed. Task 7 requires npm run preview + browser testing at localhost:4173.

**Evidence**: Verdict finding lines 19, 48: "MISSING Task 7: No production verification performed per Task 7 spec (npm run preview + browser testing)", "Production verification MISSING: Task 7 requires npm run preview + browser testing at localhost:4173 - not documented or performed"

**Implementation**: Execute complete Task 7 verification sequence from specification lines 595-610.

**Static Analysis**:
```bash
npm run build
```

**Expected**: Production build completes successfully, output shows gzipped bundle sizes, no warnings or errors.

**Verification**:
```bash
npm run preview
```

Then navigate to http://localhost:4173 (or port shown in terminal) and verify:

- Production build serves correctly at localhost:4173
- Add todos functionality works (type text, click Add, todo appears)
- Toggle completion functionality works (click checkbox, text strikes through)
- Delete todos functionality works (click Delete button, todo removed)
- Refresh page → todos persist in production build (localStorage working in production)
- No console errors in production build
- Open Network tab → verify main JS bundle < 200KB (check gzipped size)

**Expected**: ALL production functionality works identically to dev mode, todos persist across reload in production, no console errors, acceptable bundle size under 200KB, production build serves at localhost:4173.
