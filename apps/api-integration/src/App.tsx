import { useState, useEffect } from 'react';
import './App.css';
import { getCityMeta, getWeather } from './services/weatherApi';
import { CurrentWeather } from './components/CurrentWeather';
import { Forecast } from './components/Forecast';
import { SearchBar } from './components/SearchBar';
import { WeatherMap } from './components/WeatherMap';
import { WeatherAlerts } from './components/WeatherAlerts';
import { Toast } from './components/Toast';
import { cacheWeatherData, getCachedWeatherData } from './services/weatherApi';
import type { SuccessResponse, GeoLocation } from './services/weatherApi';
import type { ErrorResponse } from './lib/helpers'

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
        condition: { text: string; icon: string; code: number };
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
                condition: { text: string; icon: string };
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
    const [hasError, setHasError] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
    const [isMobileMode, setIsMobileMode] = useState<boolean>(false);

    const WEATHER_TTL_MIN = 30;
    const weatherKey = (lat: number, lon: number) => `weather:${lat.toFixed(3)},${lon.toFixed(3)}`;
    const metaKey = (q: string) => `meta:${q.trim().toLowerCase()}`;

    const defaultErrorMessage: string = "Sorry, we can't find weather for that location, please try another location."

    const setCurrentWeatherData = async (location: string | { lat: number; lon: number; name: string }) => {
        try {
            setIsLoading(true);
            setErrorMessage(null);
            let lat: number, lon: number, label: string, name: string;
            // check cache first
            if (typeof location === 'string') {
                // get data
                const cachedData = getCachedWeatherData(metaKey(location)) as
                    | SuccessResponse<GeoLocation[]>
                    | ErrorResponse
                    | null;
                const meta = cachedData || (await getCityMeta(location));
                // data found or not
                if (!meta.success) {
                    setHasError(true);
                    setErrorMessage(meta.error?.message ?? defaultErrorMessage);
                    return; // stop if error
                }
                if (!meta.data?.[0]) {
                    setHasError(true);
                    setErrorMessage(defaultErrorMessage);
                    return; // stop if no results
                }
                // cache result
                cacheWeatherData(metaKey(location), meta, WEATHER_TTL_MIN);
                // extract data
                ({ lat, lon, name } = meta.data[0]);
                label = location;
            }
            // no cache exists
            else {
                ({ lat, lon, name } = location);
                label = `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
            }
            const key = weatherKey(lat, lon);
            const cached = getCachedWeatherData<WeatherData>(key);
            if (cached) {
                setWeatherData(cached);
                setIsLoading(false);
            }
            const fresh = await getWeather(lat, lon, name);
            // data found or not
            if (!fresh.success) {
                setHasError(true);
                setErrorMessage(fresh.error?.message ?? defaultErrorMessage);
                return;
            }
            setWeatherData(fresh.data);
            // clear old cache keys
            Object.keys(localStorage).forEach((k) => {
                if (k.startsWith('weather:') || k.startsWith('meta:')) {
                    localStorage.removeItem(k);
                }
            });
            // cache result
            cacheWeatherData(key, fresh.data, WEATHER_TTL_MIN);
            localStorage.setItem('lastWeatherKey', key);
            // update history
            setSearchHistory((prev) => [
                { query: label, timestamp: Date.now() },
                ...prev.filter((i) => i.query !== label).slice(0, 9),
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLocationSelect = async (lat: number, lon: number, name?: string) => {
        try {
            setIsLoading(true);
            setErrorMessage(null);
            const key = weatherKey(lat, lon);
            const cached = getCachedWeatherData<WeatherData>(key);
            if (cached) {
                setWeatherData(cached);
                setIsLoading(false);
            }
            const weather = await getWeather(lat, lon, name as string);
            if (!weather.success) throw new Error();
            setWeatherData(weather.data);
            cacheWeatherData(key, weather.data, WEATHER_TTL_MIN);
            localStorage.setItem('lastWeatherKey', key);
            const locationName = `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
            setSearchHistory(prev => [
                { query: locationName, timestamp: Date.now() },
                ...prev.filter(item => item.query !== locationName).slice(0, 9),
            ]);
        } catch {
            setHasError(true)
            setErrorMessage(defaultErrorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    // responsive classes
    useEffect(() => {
        const targetClasses = ['laptop-small', 'tablet-mode', 'mobile-large', 'mobile-regular', 'mobile-small'];
        const checkBodyClass = () => {
            const hasClass = targetClasses.some(cls => document.body.classList.contains(cls));
            setIsMobileMode(hasClass);
        };
        checkBodyClass();
        window.addEventListener('resize', checkBodyClass);
        return () => window.removeEventListener('resize', checkBodyClass);
    }, []);

    // hydrate from cache
    useEffect(() => {
        const lastKey = localStorage.getItem('lastWeatherKey');
        if (lastKey) {
            const cached = getCachedWeatherData<WeatherData>(lastKey);
            if (cached) setWeatherData(cached);
        }
    }, []);

    // refresh data & local storage
    useEffect(() => {
        if (!weatherData) return;
        let aborted = false;
        const { lat, lon, name } = weatherData.location;
        const key = weatherKey(lat, lon);
        const refresh = async () => {
            try {
                const res = await getWeather(lat, lon, name);
                if (!aborted && res.success) {
                    setWeatherData(res.data);
                    cacheWeatherData(key, res.data, WEATHER_TTL_MIN);
                    localStorage.setItem('lastWeatherKey', key);
                }
            } catch {
                console.log("Can't refresh weather data");
            }
        };
        const id = setInterval(refresh, 60000);
        return () => {
            aborted = true;
            clearInterval(id);
        };
    }, [weatherData?.location.lat, weatherData?.location.lon, weatherData?.location.name]);

    return (
        <div className="weather-app">
            <header className="app-header">
                <h1>Weather Dashboard</h1>
                <p className="app-description">Get real-time weather information for any location</p>
            </header>

            <main className="app-content">

                <Toast message={errorMessage} visible={hasError} onClose={() => setHasError(false)} />

                <section className="implementation-area">
                    <div className="search-container">
                        <SearchBar
                            onSearch={(location) => setCurrentWeatherData(location)}
                            searchHistory={searchHistory}
                            onError={() =>
                                setErrorMessage(defaultErrorMessage)
                            }
                            addToSearchHistory={(query) =>
                                setSearchHistory(prev => [
                                    { query, timestamp: Date.now() },
                                    ...prev.filter(item => item.query !== query).slice(0, 9),
                                ])
                            }
                        />
                    </div>

                    <div className="weather-display">
                        {isLoading && <Toast message={'Loading weather data...'} visible={isLoading} onClose={() => setHasError(false)} />}

                        {!isLoading && !errorMessage && !weatherData && (
                            <div className="no-data">Search for a location to see weather information</div>
                        )}

                        {weatherData && (
                            <div className="weather-content">
                                {!isMobileMode ? (
                                    <div>
                                        <div className="top">
                                            <div className="left">
                                                <div className="current-weather">
                                                    <CurrentWeather weatherData={weatherData} />
                                                </div>
                                            </div>
                                            <div className="right">
                                                <div className="forecast">
                                                    <Forecast weatherData={weatherData} />
                                                </div>
                                                <div className="weather-alerts scroll">
                                                    <WeatherAlerts weatherData={weatherData} />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bottom">
                                            <div className="weather-map">
                                                <WeatherMap
                                                    weatherData={weatherData}
                                                    onLocationSelect={handleLocationSelect}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <div className="current-weather">
                                            <CurrentWeather weatherData={weatherData} />
                                        </div>
                                        <div className="forecast">
                                            <Forecast weatherData={weatherData} />
                                        </div>
                                        <div className="weather-alerts scroll">
                                            <WeatherAlerts weatherData={weatherData} />
                                        </div>
                                        <div className="weather-map">
                                            <WeatherMap
                                                weatherData={weatherData}
                                                onLocationSelect={handleLocationSelect}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </section>
            </main>

            <footer className="app-footer">
                <p>API Integration Challenge | Created for Station Alpha Frontend Developer Interviews</p>
            </footer>
        </div>
    );
}

export default App;
