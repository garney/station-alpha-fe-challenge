import React from "react";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import "jest-styled-components";

import { AnimatedButton } from "./AnimatedButton";

// mock reducedMotion
jest.mock('../utils/reducedMotion', () => ({
    usePrefersReducedMotion: () => false,
}));

// sizes
test("small button has small physical padding & font-size", () => {
    render(<AnimatedButton textStart="Pay" textEnd="Paid" iconName="fa:plane" size="small" />);
    const btn = screen.getByRole("button");
    expect(btn).toHaveStyleRule("padding", "12px 24px");
    expect(btn).toHaveStyleRule("font-size", "1rem");
});

test("medium button has medium physical padding & font-size", () => {
    render(<AnimatedButton textStart="Pay" textEnd="Paid" iconName="fa:plane" size="medium" />);
    const btn = screen.getByRole("button");
    expect(btn).toHaveStyleRule("padding", "15px 30px");
    expect(btn).toHaveStyleRule("font-size", "1.2rem");
});

test("large button has large physical padding & font-size", () => {
    render(<AnimatedButton textStart="Pay" textEnd="Paid" iconName="fa:plane" size="large" />);
    const btn = screen.getByRole("button");
    expect(btn).toHaveStyleRule("padding", "20px 40px");
    expect(btn).toHaveStyleRule("font-size", "1.4rem");
});

// text
test("textStart appears on initial button load", () => {
    render(<AnimatedButton textStart="Pay now" textEnd="Paid" iconName="fa:plane" />);
    expect(screen.getByText("Pay now")).toBeInTheDocument();
});

test("textEnd appears after button has been clicked", async () => {
    render(<AnimatedButton textStart="Pay now" textEnd="Paid" iconName="fa:plane" />);
    await userEvent.click(screen.getByRole('button', { name: /pay now/i }));
    await new Promise((resolve) => setTimeout(resolve, 2000)) // wait for animations to complete
    expect(screen.getByText('Paid')).toBeInTheDocument();
});
