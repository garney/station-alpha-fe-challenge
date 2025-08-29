import "@testing-library/jest-dom"   // <-- add this
import { render, screen, fireEvent } from "@testing-library/react"
import Button from "./Button"

describe("Button component", () => {
  it("renders children", () => {
    render(<Button>Click Me</Button>)
    expect(screen.getByText("Click Me")).toBeInTheDocument()
  })

  it("calls onClick when clicked", () => {
    const handleClick = jest.fn()
    render(<Button onClick={handleClick}>Click Me</Button>)
    fireEvent.click(screen.getByText("Click Me"))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it("applies 'active' class when isActive is true", () => {
    render(<Button isActive>Active</Button>)
    expect(screen.getByText("Active")).toHaveClass("active")
  })

  it("does not apply 'active' class when isActive is false", () => {
    render(<Button isActive={false}>Inactive</Button>)
    expect(screen.getByText("Inactive")).not.toHaveClass("active")
  })

  it("applies extra className", () => {
    render(<Button className="extra-class">Styled</Button>)
    expect(screen.getByText("Styled")).toHaveClass("extra-class")
  })

  it("always has base 'btn' class", () => {
    render(<Button>Base</Button>)
    expect(screen.getByText("Base")).toHaveClass("btn")
  })

  it("defaults type to 'button'", () => {
    render(<Button>Default Type</Button>)
    expect(screen.getByRole("button", { name: "Default Type" })).toHaveAttribute("type", "button")
  })

  it("accepts different button types", () => {
    render(<Button type="submit">Submit</Button>)
    expect(screen.getByRole("button", { name: "Submit" })).toHaveAttribute("type", "submit")
  })
})
