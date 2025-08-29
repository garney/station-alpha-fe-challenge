import { useState } from 'react'
import Button from './Button'

type TodoFormProps = {
    onAdd: (value: string) => void
}

const TodoForm = ({ onAdd }: TodoFormProps) => {
  const [input, setInput] = useState('')

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const value = input.trim()
    if (value) {
        onAdd(value)
        setInput('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="todo-form">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Add a new todo"
        required
      />
      <Button type="submit">Add Todo</Button>
    </form>
  )
}

export default TodoForm 