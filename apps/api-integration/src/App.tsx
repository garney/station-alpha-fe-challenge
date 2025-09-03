import { useState, useEffect } from 'react'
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
    const [isMobileMode, setIsMobileMode] = useState<boolean>(false);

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

    useEffect(() => {
        if (!weatherData) return;
        let aborted = false;
        const { lat, lon } = weatherData.location;
        const refresh = async () => {
            try {
                const res = await getWeather(lat, lon);
                if (!aborted) { 
                    setWeatherData(res.data);
                    console.log('getting weather data...')
                }
            } catch (e: any) {
                console.log("Can't refresh weather data")
            }
        };
        const id = setInterval(refresh, 60000);
        refresh();
        return () => {
            aborted = true;
            clearInterval(id);
        };
    }, [weatherData?.location.lat, weatherData?.location.lon]);

    return (
        <div className="weather-app">
            <header className="app-header">
                <h1>Weather Dashboard</h1>
                <p className="app-description">
                    Get real-time weather information for any location
                </p>
            </header>

            <main className="app-content">

                <section className="implementation-area">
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
                                ) :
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
                                }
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
