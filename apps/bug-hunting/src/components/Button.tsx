type ButtonProps = {
  isActive?: boolean
  onClick?: () => void
  children: React.ReactNode
  className?: string
  type?: React.ButtonHTMLAttributes<HTMLButtonElement>["type"]
}

const Button = ({ isActive, onClick, children, className, type = "button" }: ButtonProps) => {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`btn ${isActive ? "active" : ""} ${className || ""}`}
    >
      {children}
    </button>
  )
}

export default Button
