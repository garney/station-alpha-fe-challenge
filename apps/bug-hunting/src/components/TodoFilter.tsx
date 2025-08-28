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
        <button 
          className={`${filter === "all" ? "all" : ""}`} 
          onClick={() => handleFilterChange("all")}
        >
          All
        </button>
        <button 
          className={`${filter === "active" ? "active" : ""}`} 
          onClick={() => handleFilterChange("active")}
        >
          Active
        </button>
        <button 
          className={filter == "completed" ? "completed" : ""} 
          onClick={() => handleFilterChange("completed")}
        >
          Completed
        </button>
      </div>
      
      <button 
        className="clear-completed"
        onClick={() => onClearCompleted}
      >
        Clear completed
      </button>
    </div>
  )
}
export default TodoFilter 