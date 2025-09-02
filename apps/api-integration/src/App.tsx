import { useState } from 'react'
import './App.css'
import { getCityMeta, getWeather } from './services/weatherApi'
import { CurrentWeather } from './components/CurrentWeather'
import { Forecast } from './components/Forecast'
import { SearchBar } from './components/SearchBar'
import { WeatherMap } from './components/WeatherMap'
import { WeatherAlerts } from './components/WeatherAlerts'

export interface WeatherData {
    location: {
        name: string;
        country: string;
        lat: number;
        lon: number;
    };
    current: {
        temp_c: number;
        temp_f: number;
        condition: {
            text: string;
            icon: string;
            code: number;
        };
        wind_kph: number;
        wind_dir: string;
        humidity: number;
        feelslike_c: number;
        feelslike_f: number;
        uv: number;
    };
    forecast?: {
        forecastday: Array<{
            date: string;
            day: {
                maxtemp_c: number;
                mintemp_c: number;
                condition: {
                    text: string;
                    icon: string;
                };
                daily_chance_of_rain: number;
            };
        }>;
    };
    alerts?: {
        alert: Array<{
            headline: string;
            severity: string;
            urgency: string;
            areas: string;
            desc: string;
            effective: string;
            expires: string;
        }>;
    };
}

export interface SearchHistoryItem {
    query: string;
    timestamp: number;
}

function App() {
    const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);

    const setCurrentWeatherData = async (location: string | { lat: number; lon: number }) => {
        try {
            setIsLoading(true);
            setError(null);
            if (typeof location === 'string') {
                const meta = await getCityMeta(location);
                const weather = await getWeather(meta.data[0].lat, meta.data[0].lon);
                setWeatherData(weather.data);
                setSearchHistory(prev => [
                    { query: location, timestamp: Date.now() },
                    ...prev.filter(item => item.query !== location).slice(0, 9)
                ]);
            } else {
                const weather = await getWeather(location.lat, location.lon);
                setWeatherData(weather.data);

                const locationName = `${location.lat.toFixed(2)}, ${location.lon.toFixed(2)}`;
                setSearchHistory(prev => [
                    { query: locationName, timestamp: Date.now() },
                    ...prev.filter(item => item.query !== locationName).slice(0, 9)
                ]);
            }
            setIsLoading(false);
        } catch (e: any) {
            setError("We can't find weather for your selection, please try another location.");
            setIsLoading(false);
        }
    };

    const handleLocationSelect = async (lat: number, lon: number) => {
        try {
            setIsLoading(true);
            setError(null);
            const weather = await getWeather(lat, lon);
            setWeatherData(weather.data);
            const locationName = `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
            setSearchHistory(prev => [
                { query: locationName, timestamp: Date.now() },
                ...prev.filter(item => item.query !== locationName).slice(0, 9)
            ]);
            setIsLoading(false);
        } catch (e: any) {
            setError("We can't find weather for the selected location, please try another spot.");
            setIsLoading(false);
        }
    };

    return (
        <div className="weather-app">
            <header className="app-header">
                <h1>Weather Dashboard</h1>
                <p className="app-description">
                    Get real-time weather information for any location
                </p>
            </header>

            <main className="app-content">
                <section className="instructions">
                    <h2>API Integration Challenge</h2>
                    <p>
                        Welcome to the Weather Dashboard API Integration Challenge! Your task is to implement
                        a weather application that integrates with a public weather API.
                    </p>
                    <div className="task-list">
                        <h3>Your Tasks:</h3>
                        <ol>
                            <li>
                                <strong>Current Weather Display</strong>
                                <p>Implement a search function and display current weather conditions for the searched location.</p>
                            </li>
                            <li>
                                <strong>Search Functionality</strong>
                                <p>Add autocomplete/suggestions for city search and remember recent searches.</p>
                            </li>
                            <li>
                                <strong>Extended Forecast</strong>
                                <p>Show a 5-day forecast with temperature and conditions.</p>
                            </li>
                            <li>
                                <strong>Weather Map</strong>
                                <p>Implement a visual map showing weather patterns and allow users to select locations from the map.</p>
                            </li>
                            <li>
                                <strong>Weather Alerts</strong>
                                <p>Display any weather alerts or warnings for the selected location.</p>
                            </li>
                        </ol>
                    </div>
                    <div className="api-info">
                        <h3>Recommended APIs:</h3>
                        <ul>
                            <li><a href="https://www.weatherapi.com/" target="_blank" rel="noopener noreferrer">WeatherAPI.com</a></li>
                            <li><a href="https://openweathermap.org/api" target="_blank" rel="noopener noreferrer">OpenWeatherMap</a></li>
                            <li><a href="https://www.visualcrossing.com/weather-api" target="_blank" rel="noopener noreferrer">Visual Crossing Weather</a></li>
                        </ul>
                    </div>
                </section>

                <section className="implementation-area">
                    <h2>Your Implementation</h2>

                    {/* Search Component Placeholder */}
                    <div className="search-container">
                        <SearchBar
                            onSearch={(location) => {
                                setCurrentWeatherData(location)
                            }}
                            searchHistory={searchHistory}
                            onError={() => {
                                setError("We can't load the weather for your selected city sorry!");
                            }}
                            addToSearchHistory={(query) => {
                                setSearchHistory(prev => [
                                    { query, timestamp: Date.now() },
                                    ...prev.filter(item => item.query !== query).slice(0, 9)
                                ]);
                            }}
                        />
                    </div>

                    {/* Weather Display Placeholders */}
                    <div className="weather-display">
                        {isLoading && <div className="loading">Loading weather data...</div>}

                        {error && <div className="error-message">{error}</div>}

                        {!isLoading && !error && !weatherData && (
                            <div className="no-data">
                                Search for a location to see weather information
                            </div>
                        )}

                        {weatherData && (
                            <div className="weather-content">
                                <div className="current-weather">
                                    <CurrentWeather weatherData={weatherData} />
                                </div>
                                <div className="forecast">
                                    <Forecast weatherData={weatherData} />
                                </div>
                                <div className="weather-map">
                                    <WeatherMap
                                        weatherData={weatherData}
                                        onLocationSelect={handleLocationSelect}
                                    />
                                </div>
                                <div className="weather-alerts">
                                    <h3>Weather Alerts Placeholder</h3>
                                    <WeatherAlerts weatherData={weatherData}/>
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            </main>

            <footer className="app-footer">
                <p>
                    API Integration Challenge | Created for Station Alpha Frontend Developer Interviews
                </p>
            </footer>
        </div>
    );
}

export default App;
