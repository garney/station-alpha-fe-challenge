import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { createEvent } from '@testing-library/dom';
import TodoForm from './TodoForm';

test('form loads with the correct elements', () => {
  const { container } = render(<TodoForm onAdd={() => {}} />);
  expect(container.querySelector('form')).toBeInTheDocument();
  expect(container.querySelector('input')).toBeInTheDocument();
  expect(container.querySelector('button')).toBeInTheDocument();
  expect(screen.getByPlaceholderText('Add a new todo')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Add Todo' })).toBeInTheDocument();
});

test('when input value is entered, onChange receives an event', () => {
  render(<TodoForm onAdd={() => {}} />);
  const input = screen.getByPlaceholderText('Add a new todo') as HTMLInputElement;
  fireEvent.change(input, { target: { value: 'Buy milk' } });
  expect(input).toHaveValue('Buy milk');
});

test("cannot submit empty input", () => {
  const onAdd = jest.fn();
  render(<TodoForm onAdd={onAdd} />);
  const input = screen.getByPlaceholderText("Add a new todo");
  fireEvent.change(input, { target: { value: "   " } });
  fireEvent.click(screen.getByRole("button", { name: "Add Todo" }));
  expect(onAdd).not.toHaveBeenCalled();
});

test('on handleSubmit, preventDefault is called', () => {
  const onAdd = jest.fn();
  const { container } = render(<TodoForm onAdd={onAdd} />);
  const form = container.querySelector('form')!;
  const evt = createEvent.submit(form);
  evt.preventDefault = jest.fn();
  fireEvent(form, evt);
  expect(evt.preventDefault).toHaveBeenCalled();
});

test('on handleSubmit, onAdd is called with input value', () => {
  const onAdd = jest.fn();
  render(<TodoForm onAdd={onAdd} />);
  const input = screen.getByPlaceholderText('Add a new todo');
  fireEvent.change(input, { target: { value: 'Walk dog' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add Todo' }));
  expect(onAdd).toHaveBeenCalledWith('Walk dog');
});

test('on handleSubmit, setInput state is cleared to empty string', () => {
  render(<TodoForm onAdd={() => {}} />);
  const input = screen.getByPlaceholderText('Add a new todo') as HTMLInputElement;
  fireEvent.change(input, { target: { value: 'Something' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add Todo' }));
  expect(input).toHaveValue('');
});
