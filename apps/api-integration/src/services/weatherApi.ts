import { WeatherData } from '../App';
import type { ErrorResponse } from '../lib/helpers';
import { getLocation, celsiusToFahrenheit, getWindDirection, getErrorMessage, getCoordsFromLatLon } from './../lib/helpers'

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = import.meta.env.VITE_OPENWEATHER_BASE_URL;
const IMAGE_URL = import.meta.env.VITE_OPENWEATHER_IMAGE_URL;
const MAPS_URL = import.meta.env.VITE_OPENWEATHER_MAPS_URL;

interface SuccessResponse<T> {
    success: true;
    data: T;
}

interface GeoLocation { id?: number, name: string; lat: number; lon: number; country?: string; state?: string };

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
 * @returns Promise with object, of city meta, like Lat/Long positions etc.
 */
export const getCityMeta = async (q: string, limit: number = 5): Promise<SuccessResponse | ErrorResponse> => {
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
 * @returns Promise with weather data
 */
export const getWeather = async (lat: number, lon: number): Promise<SuccessResponse | ErrorResponse> => {
    let response: any = {}
    try {
        const url = `${BASE_URL}/data/3.0/onecall?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&exclude=minutely,hourly`;
        const response = await fetch(url)
        if (!response.ok) throw new Error()
        const data = await response.json();
        // limit forecast to 5 days
        if (Array.isArray(data.daily)) {
            data.daily = data.daily.slice(1, 6);
        }
        // standardise response
        const success: SuccessResponse = {
            success: true,
            data: transformWeatherData(data)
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
 * Get weather alerts for a location
 * @param location - City name, zip code, or coordinates
 * @returns Promise with weather alerts data
 */
export const getWeatherAlerts = async (location: string): Promise<WeatherData> => {
    try {
        // TODO: Implement API call to get weather alerts
        // Example:
        // const response = await fetch(`${BASE_URL}/forecast.json?key=${API_KEY}&q=${location}&alerts=yes`);
        // if (!response.ok) throw new Error('Weather alerts not found');
        // const data = await response.json();
        // return transformWeatherData(data);

        throw new Error('getWeatherAlerts not implemented');
    } catch (error) {
        console.error('Error fetching weather alerts:', error);
        throw error;
    }
};

/**
 * Search for locations (autocomplete)
 * @param query - Partial location name
 * @returns Promise with location suggestions
 */
export const searchLocations = async (query: string): Promise<SuccessResponse | ErrorResponse> => {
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
const transformWeatherData = (data: OpenWeather): WeatherData => {
    const object = {
        location: {
            name: getLocation(data.timezone).city || 'Unknown',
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
 * @param type - Map type (e.g., 'precipitation', 'temp', 'wind')
 * @returns Map URL string
 */
export const getWeatherMapUrl = (lat: number, lon: number, zoom: number = 10, type: number = 1): string => {

    const weatherLayers = [
        // as per: https://openweathermap.org/api/weathermaps
        { name: 'Clouds', layer: 'clouds_new', area: 'worldwide' },
        { name: 'Precipitation', layer: 'precipitation_new', area: 'worldwide' },
        { name: 'Sea level pressure', layer: 'pressure_new', area: 'worldwide' },
        { name: 'Wind speed', layer: 'wind_new', area: 'worldwide' },
        { name: 'Temperature', layer: 'temp_new', area: 'worldwide' }
    ]

    const layer = weatherLayers[type].layer
    const coords = getCoordsFromLatLon(lat, lon, zoom)
    const url = `${MAPS_URL}/map/${layer}/${zoom}/${coords.x}/${coords.y}?appid=${API_KEY}`

    return url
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