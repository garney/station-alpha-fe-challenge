import Button from './Button'

type Filter = "all" | "active" | "completed"

type TodoFilterProps = {
  filter: Filter
  onFilter: (f: Filter) => void
  onClearCompleted: () => void
}

const TodoFilter = ({ filter, onFilter, onClearCompleted }: TodoFilterProps) => {
  const handleFilterChange = (newFilter: Filter) => {
    onFilter(newFilter)
  }
  
  return (
    <div className="todo-filter">
      <div className="filter-buttons">
        <Button 
          className={`${filter === "all" ? "active" : ""}`} 
          onClick={() => handleFilterChange("all")}
        >
          All
        </Button>
        <Button 
          className={`${filter === "active" ? "active" : ""}`} 
          onClick={() => handleFilterChange("active")}
        >
          Active
        </Button>
        <Button 
          className={filter == "completed" ? "active" : ""} 
          onClick={() => handleFilterChange("completed")}
        >
          Completed
        </Button>
      </div>
      
      <Button 
        className="clear-completed"
        onClick={onClearCompleted}
      >
        Clear completed
      </Button>
    </div>
  )
}
export default TodoFilter 