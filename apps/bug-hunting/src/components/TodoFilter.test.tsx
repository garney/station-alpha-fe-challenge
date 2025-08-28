import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import TodoFilter from './TodoFilter';

// all buttons
test('renders all filter buttons and clear button', () => {
  render(<TodoFilter filter="all" onFilter={() => {}} onClearCompleted={() => {}} />);
  expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Active' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Completed' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Clear completed' })).toBeInTheDocument();
});

// individual buttons
test('when filter="all", only All is active', () => {
  render(<TodoFilter filter="all" onFilter={() => {}} onClearCompleted={() => {}} />);
  const all = screen.getByRole('button', { name: 'All' });
  const active = screen.getByRole('button', { name: 'Active' });
  const completed = screen.getByRole('button', { name: 'Completed' });
  expect(all).toHaveClass('active');
  expect(active).not.toHaveClass('active');
  expect(completed).not.toHaveClass('active');
});

test('when filter="active", only Active is active', () => {
  render(<TodoFilter filter="active" onFilter={() => {}} onClearCompleted={() => {}} />);
  const all = screen.getByRole('button', { name: 'All' });
  const active = screen.getByRole('button', { name: 'Active' });
  const completed = screen.getByRole('button', { name: 'Completed' });
  expect(active).toHaveClass('active');
  expect(all).not.toHaveClass('active');
  expect(completed).not.toHaveClass('active');
});

test('when filter="completed", only Completed is active', () => {
  render(<TodoFilter filter="completed" onFilter={() => {}} onClearCompleted={() => {}} />);
  const all = screen.getByRole('button', { name: 'All' });
  const active = screen.getByRole('button', { name: 'Active' });
  const completed = screen.getByRole('button', { name: 'Completed' });
  expect(completed).toHaveClass('active');
  expect(all).not.toHaveClass('active');
  expect(active).not.toHaveClass('active');
});

// callbacks
test('onFilter is called with correct values for each filter button', () => {
  const onFilter = jest.fn();
  render(<TodoFilter filter="all" onFilter={onFilter} onClearCompleted={() => {}} />);

  ([
    ['All', 'all'],
    ['Active', 'active'],
    ['Completed', 'completed'],
  ] as const).forEach(([label, value]) => {
    fireEvent.click(screen.getByRole('button', { name: label }));
    expect(onFilter).toHaveBeenCalledWith(value);
  });
});

test('onClearCompleted is called exactly once per click', () => {
  const onClearCompleted = jest.fn();
  render(<TodoFilter filter="all" onFilter={() => {}} onClearCompleted={onClearCompleted} />);

  const clearBtn = screen.getByRole('button', { name: 'Clear completed' });
  fireEvent.click(clearBtn);
  fireEvent.click(clearBtn);
  expect(onClearCompleted).toHaveBeenCalledTimes(2);
});
