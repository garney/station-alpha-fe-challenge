import { WeatherData } from '../App';
import { ErrorResponse, getLocation, celsiusToFahrenheit, getWindDirection, getErrorMessage, getCoordsFromLatLon } from '../lib/helpers'
import { viteEnv } from '../lib/env'

const API_KEY = viteEnv.VITE_OPENWEATHER_API_KEY ?? '';
const BASE_URL = viteEnv.VITE_OPENWEATHER_BASE_URL ?? '';
const IMAGE_URL = viteEnv.VITE_OPENWEATHER_IMAGE_URL ?? '';
const MAPS_URL = viteEnv.VITE_OPENWEATHER_MAPS_URL ?? '';
const FORCE_429_ERROR = viteEnv.VITE_FORCE_429_ERROR ?? '';

let retryAfter = 0;

export interface SuccessResponse<T> {
    success: true;
    data: T;
}

export type GeoLocation = {
    id: string;
    name: string;
    lat: number;
    lon: number;
    country: string;
    state?: string;
};

export type WeatherLayer = 'clouds_new' | 'precipitation_new' | 'pressure_new' | 'wind_new' | 'temp_new';

interface OpenWeather {
    lat: number;
    lon: number;
    timezone: string;
    timezone_offset: number;
    current: {
        dt: number;
        sunrise: number;
        sunset: number;
        temp: number;
        feels_like: number;
        pressure: number;
        humidity: number;
        dew_point: number;
        uvi: number;
        clouds: number;
        visibility: number;
        wind_speed: number;
        wind_deg: number;
        wind_gust: number;
        weather: Array<{
            id: number;
            main: string;
            description: string;
            icon: string;
        }>;
    };
    daily: Array<{
        dt: number;
        sunrise: number;
        sunset: number;
        moonrise: number;
        moonset: number;
        moon_phase: number;
        temp: {
            day: number;
            min: number;
            max: number;
            night: number;
            eve: number;
            morn: number;
        };
        feels_like: {
            day: number;
            night: number;
            eve: number;
            morn: number;
        };
        pressure: number;
        humidity: number;
        dew_point: number;
        wind_speed: number;
        wind_deg: number;
        weather: Array<{
            id: number;
            main: string;
            description: string;
            icon: string;
        }>;
        clouds: number;
        pop: number;
        rain?: number;
        uvi: number;
    }>;
    alerts?: Array<{
        sender_name: string;
        event: string;
        start: number;
        end: number;
        description: string;
        tags: string[];
        severity: string
        urgency: string
        areas: string
    }>;
};

/**
 * Custom API apiFetch for all apiFetch requests
 * @param input - Request URL or Request object
 * @param init - Optional RequestInit configuration (headers, method, body, etc.)
 * @returns A Promise resolving to a Fetch API Response (use response.ok / response.status / response.json() downstream)
 */
const apiFetch = async (input: RequestInfo, init?: RequestInit): Promise<Response> => {
    const cooldown = 30000
    // cooldown active
    if (Date.now() < retryAfter) {
        const err = new Response(JSON.stringify({ cod: 429 }), { status: 429 });
        return err;
    }
    // feature flag
    if (FORCE_429_ERROR === 'true') {
        retryAfter = Date.now() + cooldown;
        const err = new Response(JSON.stringify({ cod: 429 }), { status: 429 });
        return err;
    }
    const res = await fetch(input, init);
    // trigger cooldown
    if (res.status === 429) {
        retryAfter = Date.now() + cooldown;
    }
    return res;
}

/**
 * Get meta data for a city
 * @param string - City name with country (e.g. 'Sydney,AU')
 * @param limit - Number of results returned
 * @returns SuccessResponse promise (with city data) or ErrorResponse promise
 */
export const getCityMeta = async (q: string, limit: number = 5): Promise<SuccessResponse<GeoLocation[]> | ErrorResponse> => {
    const url = `${BASE_URL}/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=${limit}&appid=${API_KEY}`;
    try {
        // feature flag
        if (FORCE_429_ERROR === 'true') {
            const code = 429;
            return {
                success: false,
                error: {
                    code,
                    message: getErrorMessage(code)
                }
            };
        }
        const response: Response = await apiFetch(url)
        // success
        if (response.ok) {
            const data: GeoLocation[] = await response.json();
            const dataMap: GeoLocation[] = data.map((p) => ({
                id: p.id,
                name: p.name,
                lat: p.lat,
                lon: p.lon,
                country: p.country,
                state: p.state
            }));
            const success: SuccessResponse<GeoLocation[]> = {
                success: true,
                data: dataMap
            };
            return success
        }
        // fail
        else {
            const message = await response.json();
            const code = Number(message?.cod)
            const fail: ErrorResponse = {
                success: false,
                error: {
                    code: code,
                    message: getErrorMessage(code)
                }
            }
            return fail
        }
    }
    // standard fallback response
    catch (error) {
        return {
            success: false,
            error: {
                code: 500,
                message: (error as Error).message ?? 'Unknown error'
            }
        };
    }
}

/**
 * Get name from lat/lon coordinates
 * @param lat - Latitude of location
 * @param long - Longitude of location
 * @returns City name string
 */
export const getCityNameFromCoords = async (lat: number, lon: number): Promise<SuccessResponse<GeoLocation[]> | ErrorResponse> => {
    const url = `${BASE_URL}/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`
    try {
        // feature flag
        if (FORCE_429_ERROR === 'true') {
            const code = 429;
            return {
                success: false,
                error: {
                    code,
                    message: getErrorMessage(code)
                }
            };
        }
        const response: Response = await apiFetch(url)
        // success
        if (response.ok) {
            const data: GeoLocation[] = await response.json();
            const success: SuccessResponse<GeoLocation[]> = {
                success: true,
                data: data
            };
            return success
        }
        // fail
        else {
            const message = await response.json();
            const code = Number(message?.cod)
            const fail: ErrorResponse = {
                success: false,
                error: {
                    code: code,
                    message: getErrorMessage(code)
                }
            }
            return fail
        }
    }
    // standard fallback response
    catch (error) {
        return {
            success: false,
            error: {
                code: 500,
                message: (error as Error).message ?? 'Unknown error'
            }
        };
    }
}

/**
 * Get current weather data for a location
 * @param lat - Latitude of location
 * @param long - Longitude of location
 * @returns SuccessResponse promise (with weather data) or ErrorResponse promise
 */
export const getWeather = async (lat: number, lon: number, cityName?: string): Promise<SuccessResponse<WeatherData> | ErrorResponse> => {
    if (!cityName) {
        const cityObject = await getCityNameFromCoords(lat, lon);
        if (!cityObject.success) {
            return cityObject as ErrorResponse;
        }
        cityName = cityObject.data[0].name;
    }
    const url = `${BASE_URL}/data/3.0/onecall?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&exclude=minutely,hourly`;
    try {
        // feature flag
        if (FORCE_429_ERROR === 'true') {
            const code = 429;
            return {
                success: false,
                error: {
                    code,
                    message: getErrorMessage(code)
                }
            };
        }
        const response = await apiFetch(url);
        // success
        if (response.ok) {
            const data: OpenWeather = await response.json();
            if (Array.isArray(data.daily)) {
                data.daily = data.daily.slice(1, 6);
            }
            const success: SuccessResponse<WeatherData> = {
                success: true,
                data: transformWeatherData(data, cityName) as WeatherData
            }
            return success
        }
        // fail
        else {
            const message = await response.json();
            const code = Number(message?.cod)
            const fail: ErrorResponse = {
                success: false,
                error: {
                    code: code,
                    message: getErrorMessage(code)
                }
            }
            return fail
        }
    }
    // standard fallback response
    catch (error) {
        return {
            success: false,
            error: {
                code: 500,
                message: (error as Error).message ?? 'Unknown error'
            }
        };
    }
};

/**
 * Search for locations (autocomplete)
 * @param query - Partial location name
 * @returns SuccessResponse promise (with location data) or ErrorResponse promise
 */
export const searchLocations = async (query: string): Promise<SuccessResponse<GeoLocation[]> | ErrorResponse> => {
    try {
        // feature flag
        if (FORCE_429_ERROR === 'true') {
            const code = 429;
            return {
                success: false,
                error: {
                    code,
                    message: getErrorMessage(code)
                }
            };
        }
        const response = await getCityMeta(query, 5);
        // success
        if (response.success) {
            const results = response.data.map((location) => ({
                id: crypto.randomUUID(),
                name: `${location.name}${location.state ? `, ${location.state}` : ''}${location.country ? `, ${location.country}` : ''}`,
                lat: location.lat,
                lon: location.lon,
                country: location.country,
                state: location.state
            }));
            const success: SuccessResponse<GeoLocation[]> = {
                success: true,
                data: results
            };
            return success
        }
        // fail
        else {
            const message = await response.error;
            const code = Number(message?.code)
            const fail: ErrorResponse = {
                success: false,
                error: {
                    code: code,
                    message: getErrorMessage(code)
                }
            }
            return fail
        }
    }
    // standard fallback response
    catch (error) {
        return {
            success: false,
            error: {
                code: 500,
                message: (error as Error).message ?? 'Unknown error'
            }
        };
    }
};

/**
 * Transform raw API data to our application's data structure
 * @param data - Raw data from API
 * @returns Transformed WeatherData object
 */
export const transformWeatherData = (data: OpenWeather, cityName: string): WeatherData => {
    const object = {
        location: {
            name: cityName || 'Unknown',
            country: getLocation(data.timezone).country || 'Unknown',
            lat: data.lat || 0,
            lon: data.lon || 0
        },
        current: {
            temp_c: data.current?.temp || 0,
            temp_f: celsiusToFahrenheit(data.current?.temp) || 0,
            condition: {
                text: data.current.weather[0]?.description || 'Unknown',
                icon: `${IMAGE_URL}/img/wn/${data.current.weather[0]?.icon || ''}@2x.png`,
                code: data.current.weather[0]?.id || 0
            },
            wind_kph: data.current?.wind_gust || 0,
            wind_dir: getWindDirection(data.current?.wind_deg) || 'N',
            humidity: data.current?.humidity || 0,
            feelslike_c: data.current?.feels_like || 0,
            feelslike_f: celsiusToFahrenheit(data.current?.feels_like) || 0,
            uv: data.current?.uvi || 0
        },
        forecast: data.daily ? {
            forecastday: data.daily.map((day) => ({
                date: new Date(day.dt * 1000).toISOString().split('T')[0],
                day: {
                    maxtemp_c: day.temp.max,
                    mintemp_c: day.temp.min,
                    condition: {
                        text: day.weather[0].description,
                        icon: `${IMAGE_URL}/img/wn/${day.weather[0].icon || ''}@2x.png`
                    },
                    daily_chance_of_rain: day.pop * 100
                }
            }))
        } : undefined,
        alerts: data.alerts && data.alerts.length > 0 ? {
            alert: data.alerts.map((alert) => ({
                headline: alert.event || '',
                severity: alert.severity || '',
                urgency: alert.urgency || '',
                areas: alert.areas || '',
                desc: alert.description || '',
                effective: '',
                expires: ''
            }))
        } : undefined
    };
    return object
};

/**
 * Get map URL for a location
 * @param lat - Latitude
 * @param lon - Longitude
 * @param zoom - Zoom level (1-18)
 * @param layer - Layer type (e.g. 'precipitation_new', 'clouds_new', etc.)
 * @returns SuccessResponse promise (with map url) or ErrorResponse promise
 * @docs https://openweathermap.org/api/weathermaps
 */
export const getWeatherMapUrl = async (lat: number, lon: number, zoom: number = 3, layer: WeatherLayer): Promise<SuccessResponse<string> | ErrorResponse> => {
    const coords = getCoordsFromLatLon(lat, lon, zoom)
    const url = `${MAPS_URL}/map/${layer}/${zoom}/${coords.x}/${coords.y}.png?appid=${API_KEY}`
    try {
        // feature flag
        if (FORCE_429_ERROR === 'true') {
            const code = 429;
            return {
                success: false,
                error: {
                    code,
                    message: getErrorMessage(code)
                }
            };
        }
        const response = await apiFetch(url)
        // success
        if (response.ok) {
            const data = url
            const success: SuccessResponse<string> = {
                success: true,
                data: data
            };
            return success
        }
        // fail
        else {
            const message = await response.json();
            const code = Number(message?.cod)
            const fail: ErrorResponse = {
                success: false,
                error: {
                    code: code,
                    message: getErrorMessage(code)
                }
            }
            return fail
        }
    }
    // standard fallback response
    catch (error) {
        return {
            success: false,
            error: {
                code: 500,
                message: (error as Error).message ?? 'Unknown error'
            }
        };
    }
};

/**
 * Cache weather data in localStorage
 * @param key - Cache key
 * @param data - Data to cache
 * @param expirationMinutes - Cache expiration in minutes
 */
export const cacheWeatherData = <T>(key: string, data: T, expirationMinutes: number): void => {
    const now = new Date();
    const item = {
        data,
        expiry: now.getTime() + expirationMinutes * 60 * 1000,
    };
    return localStorage.setItem(key, JSON.stringify(item));
};

/**
 * Get cached weather data from localStorage
 * @param key - Cache key
 * @returns Cached data or null if expired/not found
 */
export const getCachedWeatherData = <T>(key: string): T | null => {
    const itemStr = localStorage.getItem(key);
    if (!itemStr) return null;
    const item = JSON.parse(itemStr);
    const now = new Date();
    if (now.getTime() > item.expiry) {
        localStorage.removeItem(key);
        return null;
    }
    return item.data;
}; 