import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import TodoList from './TodoList';

const t1 = { id: '1', text: 'First', completed: false };
const t2 = { id: '2', text: 'Second', completed: true };

// list handling
test('when todo is added it appears in the list', () => {
  const { rerender } = render(<TodoList todos={[t1]} onToggle={() => {}} onDelete={() => {}} />);
  expect(screen.getAllByRole('listitem')).toHaveLength(1);

  rerender(<TodoList todos={[t1, t2]} onToggle={() => {}} onDelete={() => {}} />);
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByText('Second')).toBeInTheDocument();
});

test('when todo is deleted it is removed from the list', () => {
  const { rerender } = render(<TodoList todos={[t1, t2]} onToggle={() => {}} onDelete={() => {}} />);
  expect(screen.getAllByRole('listitem')).toHaveLength(2);

  rerender(<TodoList todos={[t1]} onToggle={() => {}} onDelete={() => {}} />);
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  expect(screen.queryByText('Second')).not.toBeInTheDocument();
});

// classes
test("when todo is selected the 'completed' class is added", () => {
  const { container } = render(<TodoList todos={[{ ...t1, completed: true }]} onToggle={() => {}} onDelete={() => {}} />);
  const li = container.querySelector('li')!;
  expect(li).toHaveClass('completed');
});

test("when completed todo is unselected the 'completed' class is removed", () => {
  const { container, rerender } = render(<TodoList todos={[t2]} onToggle={() => {}} onDelete={() => {}} />);
  const li = () => container.querySelector('li')!;
  expect(li()).toHaveClass('completed');

  rerender(<TodoList todos={[{ ...t2, completed: false }]} onToggle={() => {}} onDelete={() => {}} />);
  expect(li()).not.toHaveClass('completed');
});

// events
test('when input is selected the onChange event is triggered (once per click)', () => {
  const onToggle = jest.fn();
  render(<TodoList todos={[t1]} onToggle={onToggle} onDelete={() => {}} />);
  const checkbox = screen.getByRole('checkbox');
  fireEvent.click(checkbox);
  expect(onToggle).toHaveBeenCalledTimes(1);
});

test('when button is clicked the onClick event is triggered', () => {
  const onDelete = jest.fn();
  render(<TodoList todos={[t1]} onToggle={() => {}} onDelete={onDelete} />);
  const btn = screen.getByRole('button', { name: 'Delete' });
  fireEvent.click(btn);
  expect(onDelete).toHaveBeenCalledTimes(1);
});

// callbacks
test('when input is selected onToggle is called with Todo ID', () => {
  const onToggle = jest.fn();
  render(<TodoList todos={[t1]} onToggle={onToggle} onDelete={() => {}} />);
  fireEvent.click(screen.getByRole('checkbox'));
  expect(onToggle).toHaveBeenCalledWith('1');
});

test('when button is clicked onDelete is called with Todo ID', () => {
  const onDelete = jest.fn();
  render(<TodoList todos={[t1, t2]} onToggle={() => {}} onDelete={onDelete} />);
  fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[1]);
  expect(onDelete).toHaveBeenCalledWith('2');
});
