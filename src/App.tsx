import { useLocalStorageTodos } from './hooks/useLocalStorageTodos';
import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';
import './App.css';

function App() {
  const { todos, addTodo, toggleTodo, deleteTodo } = useLocalStorageTodos();

  return (
    <div className="app">
      <h1>Todo App</h1>
      <TodoInput onAdd={addTodo} />
      <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
    </div>
  );
}

export default App;
