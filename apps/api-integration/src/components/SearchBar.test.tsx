import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar';
import { searchLocations } from '../services/weatherApi';

jest.mock('../services/weatherApi', () => ({
  searchLocations: jest.fn(),
}));

describe('SearchBar component tests', () => {

  const mockOnSearch = jest.fn();
  const mockOnError = jest.fn();
  const mockAddToSearchHistory = jest.fn();
  const history = [
    { query: 'Rio de Janeiro', timestamp: 1700000000000 },
    { query: 'Sydney', timestamp: 1700001000000 },
  ];

  beforeEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('renders input and buttons', () => {
    render(
      <SearchBar
        onSearch={mockOnSearch}
        onError={mockOnError}
        searchHistory={history}
        addToSearchHistory={mockAddToSearchHistory}
      />
    );
    expect(screen.getByPlaceholderText(/search for a city/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^search$/i })).toBeInTheDocument();
  });

  it('calls onSearch and addToSearchHistory on submit', async () => {
    const user = userEvent.setup();
    render(
      <SearchBar
        onSearch={mockOnSearch}
        onError={mockOnError}
        searchHistory={[]}
        addToSearchHistory={mockAddToSearchHistory}
      />
    );
    const input = screen.getByPlaceholderText(/search for a city/i);
    await user.type(input, 'Tokyo');
    await user.click(screen.getByRole('button', { name: /^search$/i }));
    expect(mockOnSearch).toHaveBeenCalledWith('Tokyo');
    expect(mockAddToSearchHistory).toHaveBeenCalledWith('Tokyo');
  });

  it('shows suggestions when typing more than 2 characters', async () => {
    (searchLocations as jest.Mock).mockResolvedValue({
      success: true,
      data: [{ id: 1, name: 'Paris' }, { id: 2, name: 'Parma' }],
    });
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <SearchBar
        onSearch={mockOnSearch}
        onError={mockOnError}
        searchHistory={[]}
        addToSearchHistory={mockAddToSearchHistory}
      />
    );
    const input = screen.getByPlaceholderText(/search for a city/i);
    await user.type(input, 'Par');
    await waitFor(() => expect(searchLocations).toHaveBeenCalledTimes(1));
    await waitFor(() => {
      expect(screen.getByText('Paris')).toBeInTheDocument();
      expect(screen.getByText('Parma')).toBeInTheDocument();
    });
  });

  it('calls onError if searchLocations fails', async () => {
    (searchLocations as jest.Mock).mockRejectedValue({ message: 'Network error' });
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <SearchBar
        onSearch={mockOnSearch}
        onError={mockOnError}
        searchHistory={[]}
        addToSearchHistory={mockAddToSearchHistory}
      />
    );
    const input = screen.getByPlaceholderText(/search for a city/i);
    await user.type(input, 'Lon');
    await waitFor(() => expect(searchLocations).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(mockOnError).toHaveBeenCalledWith({
        code: undefined,
        message: 'Network error',
      })
    );
  });

  it('lets you click a suggestion', async () => {
    (searchLocations as jest.Mock).mockResolvedValue({
      success: true,
      data: [{ id: 1, name: 'Berlin' }],
    });
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <SearchBar
        onSearch={mockOnSearch}
        onError={mockOnError}
        searchHistory={[]}
        addToSearchHistory={mockAddToSearchHistory}
      />
    );
    const input = screen.getByPlaceholderText(/search for a city/i);
    await user.type(input, 'Ber');
    await waitFor(() => expect(searchLocations).toHaveBeenCalledTimes(1));
    const suggestion = await screen.findByText('Berlin');
    await user.click(suggestion);
    expect(mockOnSearch).toHaveBeenCalledWith('Berlin');
    expect(mockAddToSearchHistory).toHaveBeenCalledWith('Berlin');
  });

  it('shows history when input is empty and focused', async () => {
    const user = userEvent.setup();
    render(
      <SearchBar
        onSearch={mockOnSearch}
        onError={mockOnError}
        searchHistory={history}
        addToSearchHistory={mockAddToSearchHistory}
      />
    );
    const input = screen.getByPlaceholderText(/search for a city/i);
    await user.click(input);
    await waitFor(() => {
      expect(screen.getByText('Rio de Janeiro')).toBeInTheDocument();
      expect(screen.getByText('Sydney')).toBeInTheDocument();
    });
    await user.click(screen.getByText('Sydney'));
    expect(mockOnSearch).toHaveBeenCalledWith('Sydney');
  });
});
