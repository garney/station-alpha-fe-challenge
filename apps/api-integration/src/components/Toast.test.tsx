import { render, screen, fireEvent, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Toast } from "./Toast";

jest.useFakeTimers();

describe("Toast", () => {

    it("shows a message", () => {
        render(<Toast message="Hello world" visible={true} />);
        expect(screen.getByText("Hello world")).toBeInTheDocument();
    });

    it("is visible when visible=true", () => {
        render(<Toast message="Visible toast" visible={true} />);
        expect(screen.getByText("Visible toast")).toBeInTheDocument();
    });

    it("is not visible when visible=false", () => {
        render(<Toast message="Hidden toast" visible={false} />);
        expect(screen.queryByText("Hidden toast")).not.toBeInTheDocument();
    });

    it("closes when onClose is called", () => {
        const handleClose = jest.fn();
        render(<Toast message="Close me" visible={true} onClose={handleClose} />);
        fireEvent.click(screen.getByRole("button", { name: /✕/i }));
        act(() => {
            jest.advanceTimersByTime(300);
        });
        expect(handleClose).toHaveBeenCalled();
        expect(screen.queryByText("Close me")).not.toBeInTheDocument();
    });

    it("is visible for the duration set", () => {
        render(<Toast message="Timed toast" visible={true} duration={2000} />);
        expect(screen.getByText("Timed toast")).toBeInTheDocument();
        act(() => {
            jest.advanceTimersByTime(1500);
        });
        expect(screen.getByText("Timed toast")).toBeInTheDocument();
    });

    it("is not visible after the duration period", () => {
        const handleClose = jest.fn();
        render(<Toast message="Auto dismiss" visible={true} duration={2000} onClose={handleClose} />);
        act(() => {
            jest.advanceTimersByTime(2000);
        });
        act(() => {
            jest.advanceTimersByTime(300);
        });
        expect(handleClose).toHaveBeenCalled();
        expect(screen.queryByText("Auto dismiss")).not.toBeInTheDocument();
    });
});
