import { WeatherData } from '../App';
import { ErrorResponse, getLocation, celsiusToFahrenheit, getWindDirection, getErrorMessage, getCoordsFromLatLon } from '../lib/helpers'
import { viteEnv } from '../lib/env'

const API_KEY = viteEnv.VITE_OPENWEATHER_API_KEY ?? '';
const BASE_URL = viteEnv.VITE_OPENWEATHER_BASE_URL ?? '';
const IMAGE_URL = viteEnv.VITE_OPENWEATHER_IMAGE_URL ?? '';
const MAPS_URL = viteEnv.VITE_OPENWEATHER_MAPS_URL ?? '';

interface SuccessResponse<T> {
    success: true;
    data: T;
}

interface GeoLocation { id?: number, name: string; lat: number; lon: number; country?: string; state?: string };

export type WeatherLayer = 'clouds_new' | 'precipitation_new' | 'pressure_new' | 'wind_new' | 'temp_new';

interface OpenWeather {
    lat: number;
    lon: number;
    timezone: string;
    timezone_offset: number;
    current: {
        temp: number
        wind_gust: number
        wind_deg: number
        humidity: number
        feels_like: number
        uvi: number
        weather: {
            description: string
            icon: string
            id: number
        }[]
    };
    minutely?: [];
    hourly?: [];
    daily?: [];
    alerts?: [];
};

/**
 * Get meta data for a city
 * @param string - City name with country (e.g. 'Sydney,AU')
 * @param limit - Number of results returned
 * @returns SuccessResponse promise (with city data) or ErrorResponse promise
 */
export const getCityMeta = async (q: string, limit: number = 5): Promise<SuccessResponse<T> | ErrorResponse> => {
    const url = `${BASE_URL}/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=${limit}&appid=${API_KEY}`;
    let response: any = {}
    try {
        response = await fetch(url);
        if (!response.ok) throw new Error()
        const data = await response.json();
        const dataMap: GeoLocation = data.map(p => ({
            name: p.name,
            lat: p.lat,
            lon: p.lon,
            country: p.country,
            state: p.state
        }));
        // standardise response
        const success: SuccessResponse = {
            success: true,
            data: dataMap
        };
        return success
    } catch (error) {
        const message = await response.json()
        // standardise response
        const fail: ErrorResponse = {
            success: false,
            error: {
                code: message?.cod,
                message: getErrorMessage(message?.cod)
            }
        }
        return fail
    }
}

/**
 * Get name from lat/lon coordinates
 * @param lat - Latitude of location
 * @param long - Longitude of location
 * @returns City name string
 */
export const getCityNameFromCoords = async (lat: number, lon: number): Promise<SuccessResponse<T> | ErrorResponse> => {
    const url = `${BASE_URL}/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`
    let response: any = {}
    try {
        response = await fetch(url)
        if (!response.ok) throw new Error()
        const data = await response.json();
        // standardise response
        const success: SuccessResponse = {
            success: true,
            data: data
        };
        return success
    } catch (error) {
        const message = await response.json()
        // standardise response
        const fail: ErrorResponse = {
            success: false,
            error: {
                code: message?.cod,
                message: getErrorMessage(message?.cod) || error as string
            }
        }
        return fail
    }
}

/**
 * Get current weather data for a location
 * @param lat - Latitude of location
 * @param long - Longitude of location
 * @returns SuccessResponse promise (with weather data) or ErrorResponse promise
 */
export const getWeather = async (lat: number, lon: number, cityName?: string): Promise<SuccessResponse<T> | ErrorResponse> => {
    if (!cityName) {
        const cityObject = await getCityNameFromCoords(lat, lon);
        if (!cityObject.success) {
            return cityObject as ErrorResponse;
        }
        cityName = cityObject.data[0].name;
    }
    let response: any = {}
    try {
        const url = `${BASE_URL}/data/3.0/onecall?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&exclude=minutely,hourly`;
        response = await fetch(url);
        if (!response.ok) throw new Error();
        const data = await response.json();
        // limit forecast to 5 days
        if (Array.isArray(data.daily)) {
            data.daily = data.daily.slice(1, 6);
        }
        // standardise response
        const success: SuccessResponse = {
            success: true,
            data: transformWeatherData(data, cityName)
        };
        return success
    } catch (error) {
        const message = await response.json()
        // standardise response
        const fail: ErrorResponse = {
            success: false,
            error: {
                code: message?.cod,
                message: getErrorMessage(message?.cod) || error as string
            }
        }
        return fail
    }
};

/**
 * Search for locations (autocomplete)
 * @param query - Partial location name
 * @returns SuccessResponse promise (with location data) or ErrorResponse promise
 */
export const searchLocations = async (query: string): Promise<SuccessResponse<T> | ErrorResponse> => {
    let response: any = {}
    try {
        const queryCities = await getCityMeta(query, 5);
        if (!queryCities.success) {
            return queryCities;
        }
        const results = queryCities.data.map((location: GeoLocation) => ({
            id: crypto.randomUUID(),
            name: `${location.name}${location.state ? `, ${location.state}` : ''}${location.country ? `, ${location.country}` : ''}`,
            lat: location.lat,
            lon: location.lon,
            country: location.country,
            state: location.state
        }));
        // standardise response
        const success: SuccessResponse = {
            success: true,
            data: results
        };
        return success
    } catch (error) {
        const message = await response.json()
        // standardise response
        const fail: ErrorResponse = {
            success: false,
            error: {
                code: message?.cod,
                message: getErrorMessage(message?.cod) || error as string
            }
        }
        return fail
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
            forecastday: data.daily.map((day: any) => ({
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
            alert: data.alerts.map((alert: any) => ({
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
export const getWeatherMapUrl = async (lat: number, lon: number, zoom: number = 3, layer: WeatherLayer): Promise<SuccessResponse<T> | ErrorResponse> => {
    let response: any = {}
    const coords = getCoordsFromLatLon(lat, lon, zoom)
    const url = `${MAPS_URL}/map/${layer}/${zoom}/${coords.x}/${coords.y}.png?appid=${API_KEY}`
    try {
        response = await fetch(url)
        if (!response.ok) throw new Error()
        const data = url
        // standardise response
        const success: SuccessResponse = {
            success: true,
            data: data
        };
        return success
    }
    catch(error) {
        const message = await response.json()
        // standardise response
        const fail: ErrorResponse = {
            success: false,
            error: {
                code: message?.cod,
                message: getErrorMessage(message?.cod) || error as string
            }
        }
        return fail
    }
};

/**
 * Cache weather data in localStorage
 * @param key - Cache key
 * @param data - Data to cache
 * @param expirationMinutes - Cache expiration in minutes
 */
export const cacheWeatherData = (key: string, data: any, expirationMinutes: number = 30): void => {
    const now = new Date();
    const item = {
        data,
        expiry: now.getTime() + expirationMinutes * 60 * 1000,
    };
    localStorage.setItem(key, JSON.stringify(item));
};

/**
 * Get cached weather data from localStorage
 * @param key - Cache key
 * @returns Cached data or null if expired/not found
 */
export const getCachedWeatherData = (key: string): any | null => {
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