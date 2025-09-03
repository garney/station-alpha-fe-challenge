import { useState, useEffect, FormEvent } from 'react';
import { SearchHistoryItem } from '../App';
import { searchLocations } from '../services/weatherApi';

interface SearchBarProps {
    onSearch: (location: string) => Promise<void> | void;
    onError?: (error: { code?: string | number; message: string }) => void;
    searchHistory: SearchHistoryItem[];
    addToSearchHistory: (query: string) => void;
}

export const SearchBar = ({ onSearch, onError, searchHistory, addToSearchHistory }: SearchBarProps) => {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState<{ id: string; name: string }[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showHistory, setShowHistory] = useState(false);

    useEffect(() => {
        const fetchSuggestions = async () => {
            if (query.length < 3) {
                setSuggestions([]);
                return;
            }
            try {
                const results = await searchLocations(query);
                if (!results.success) {
                    onError?.({ code: results.error.code, message: results.error.message });
                    setSuggestions([]);
                    return;
                }
                setSuggestions(
                    results.data.filter((item: { id: string; name: string }) =>
                        item.name.toLowerCase().includes(query.toLowerCase())
                    )
                );
            } catch (error: unknown) {
                const err = error as { code?: string | number; message?: string };
                setSuggestions([]);
                onError?.({ code: err.code, message: err.message ?? 'Failed to fetch suggestions' });
            }
        };

        const debounceTimer = setTimeout(fetchSuggestions, 500);
        return () => clearTimeout(debounceTimer);
    }, [query, onError]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query);
            addToSearchHistory(query);
            setQuery('')
            setShowSuggestions(false);
            setShowHistory(false);
        }
    };

    const handleSuggestionClick = (suggestion: string) => {
        setQuery(suggestion);
        onSearch(suggestion);
        addToSearchHistory(suggestion);
        setQuery('')
        setShowSuggestions(false);
    };

    const handleHistoryClick = (historyItem: string) => {
        setQuery(historyItem);
        onSearch(historyItem);
        addToSearchHistory(historyItem);
        setQuery('')
        setShowHistory(false);
    };

    return (
        <div className="search-bar-container">
            <form onSubmit={handleSubmit} className="search-form">
                <div className="search-input-wrapper">
                    <input
                        type="text"
                        value={query}
                        aria-label="Search for a city"
                        onChange={(e) => {
                            const newQuery = e.target.value;
                            setQuery(newQuery);
                            if (newQuery.trim() === '') {
                                setShowSuggestions(false);
                                setShowHistory(searchHistory.length > 0);
                            } else {
                                setShowSuggestions(true);
                                setShowHistory(false);
                            }
                        }}
                        onFocus={() => {
                            if (query.trim() === '') {
                                setShowSuggestions(false);
                                setShowHistory(searchHistory.length > 0);
                            } else {
                                setShowSuggestions(true);
                                setShowHistory(false);
                            }
                        }}
                        onBlur={() => {
                            setTimeout(() => {
                                setShowSuggestions(false);
                                setShowHistory(false);
                            }, 200);
                        }}
                        placeholder="Search for a city..."
                        className="search-input"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery('')}
                            className="clear-button"
                            aria-label="Clear search"
                        >
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M13 1L1 13M1 1L13 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                        </button>
                    )}
                    <button type="submit" className="search-button">
                        Search
                    </button>
                </div>

                {/* Suggestions dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                    <ul className="suggestions-list">
                        {suggestions.map((suggestion) => (
                            <li
                                key={suggestion.id}
                                onClick={() => handleSuggestionClick(suggestion.name)}
                                className="suggestion-item"
                            >
                                {suggestion.name}
                            </li>
                        ))}
                    </ul>
                )}

                {/* Search history dropdown */}
                {showHistory && searchHistory.length > 0 && (
                    <div className="search-history">
                        <h4>Recent Searches</h4>
                        <ul className="history-list">
                            {searchHistory.map((item, index) => (
                                <li
                                    key={index}
                                    onClick={() => handleHistoryClick(item.query)}
                                    className="history-item"
                                >
                                    {item.query}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </form>
        </div>
    );
};