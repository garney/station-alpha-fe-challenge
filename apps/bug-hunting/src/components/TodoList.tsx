import type { Todo } from './../App'
import Button from './Button'

type TodoListProps = {
  todos: Todo[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}

const TodoList = ({ todos, onToggle, onDelete }: TodoListProps) => {
  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
          <input 
            type="checkbox" 
            checked={todo.completed} 
            onChange={() => onToggle(todo.id)}
          />
          <span>{todo.text}</span>
          <Button 
            className="delete-btn"
            onClick={() => onDelete(todo.id)}
          >
            Delete
          </Button>
        </li>
      ))}
    </ul>
  )
}

export default TodoList 