/* eslint-disable @typescript-eslint/no-explicit-any */
import * as api from './weatherApi';

jest.mock('../lib/env', () => ({
    viteEnv: {
        VITE_OPENWEATHER_API_KEY: 'test-key',
        VITE_OPENWEATHER_BASE_URL: 'https://api.example.test',
        VITE_OPENWEATHER_IMAGE_URL: 'https://img.example.test',
        VITE_OPENWEATHER_MAPS_URL: 'https://maps.example.test',
    },
}));

// mock crypto
if (!(global as any).crypto) (global as any).crypto = {} as any;
if (!(global as any).crypto.randomUUID) (global as any).crypto.randomUUID = () => 'uuid-123';

const mockFetch = jest.fn();
global.fetch = mockFetch;

beforeEach(() => {
    jest.resetAllMocks();
    localStorage.clear();
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2025-01-01T00:00:00Z'));
});

afterEach(() => {
    jest.useRealTimers();
});

function mockFetchOnce(payload: any, ok = true) {
    mockFetch.mockResolvedValue({ ok, json: async () => payload });
}

describe('getCityMeta', () => {

    it('returns mapped city results on success', async () => {
        const payload = [{ name: 'Sydney', lat: -33.8688, lon: 151.2093, country: 'AU', state: 'NSW' }];
        mockFetchOnce(payload, true);
        const res: any = await api.getCityMeta('Sydney,AU', 5);
        expect(fetch).toHaveBeenCalledTimes(1);
        // verify success response shape
        expect(res).toEqual({
            success: true,
            data: res.data
        });
    });

    it('returns correct error response shape', async () => { // note: specific errors are tested in helpers.test.ts
        mockFetchOnce({ cod: 404 }, false);
        const res: any = await api.getCityMeta('Nowhere', 1);
        expect(res).toEqual({
            success: false,
            error: {
                code: expect.any(Number),
                message: expect.any(String)
            }
        });
        expect(res.error.message.trim().length).toBeGreaterThan(0); // message should not be empty
    });
});

describe('getCityNameFromCoords', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should return success response with data when API call is successful', async () => {
        const mockData = [{ name: 'London', country: 'UK' }];
        mockFetchOnce(mockData, true);
        const result = await api.getCityNameFromCoords(51.5074, -0.1278);
        expect(mockFetch).toHaveBeenCalledWith(
            'https://api.example.test/geo/1.0/reverse?lat=51.5074&lon=-0.1278&limit=1&appid=test-key',
            undefined
        );
        expect(result).toEqual({
            success: true,
            data: mockData
        });
    });

    it('returns correct error response shape', async () => { // note: specific errors are tested in helpers.test.ts
        mockFetchOnce({ cod: 404 }, false);
        const res = await api.getCityNameFromCoords(0, 0);
        expect(res).toEqual({
            success: false,
            error: {
                code: expect.any(Number),
                message: expect.any(String)
            }
        });
        expect(res.error.message.trim().length).toBeGreaterThan(0); // message should not be empty
    });

    it('should handle different coordinate values correctly', async () => {
        const mockData = [{ name: 'New York', country: 'US' }];
        mockFetchOnce(mockData, true);
        // negative coordinates
        await api.getCityNameFromCoords(-40.9006, 174.8860);
        expect(mockFetch).toHaveBeenCalledWith(
            'https://api.example.test/geo/1.0/reverse?lat=-40.9006&lon=174.886&limit=1&appid=test-key',
            undefined
        );
        mockFetch.mockClear();
        mockFetchOnce(mockData, true);
        // decimal coordinates
        await api.getCityNameFromCoords(35.6895, 139.6917);
        expect(mockFetch).toHaveBeenCalledWith(
            'https://api.example.test/geo/1.0/reverse?lat=35.6895&lon=139.6917&limit=1&appid=test-key',
            undefined
        );
    });
});

describe('getWeather', () => {

    beforeEach(() => {
        jest.spyOn(api, 'getCityNameFromCoords').mockResolvedValue({
            success: true,
            data: [{ name: 'Sydney' }]
        } as any);
    });

    it('returns transformed weather data on success', async () => {
        const payload = {
            lat: -33.8688,
            lon: 151.2093,
            timezone: 'Australia/Sydney',
            timezone_offset: 36000,
            current: {
                temp: 23,
                wind_gust: 12,
                wind_deg: 45,
                humidity: 60,
                feels_like: 24,
                uvi: 6,
                weather: [{ description: 'Clear', icon: '01d', id: 800 }],
            },
            daily: [
                { dt: 1700000000, temp: { max: 30, min: 20 }, weather: [{ description: 'Sunny', icon: '01d' }], pop: 0.1 },
                { dt: 1700086400, temp: { max: 28, min: 18 }, weather: [{ description: 'Cloudy', icon: '02d' }], pop: 0.3 },
                { dt: 1700172800, temp: { max: 25, min: 15 }, weather: [{ description: 'Rain', icon: '10d' }], pop: 0.8 },
                { dt: 1700259200, temp: { max: 27, min: 17 }, weather: [{ description: 'Partly cloudy', icon: '03d' }], pop: 0.2 },
                { dt: 1700345600, temp: { max: 29, min: 19 }, weather: [{ description: 'Clear', icon: '01d' }], pop: 0.1 },
                { dt: 1700432000, temp: { max: 26, min: 16 }, weather: [{ description: 'Showers', icon: '09d' }], pop: 0.6 },
                { dt: 1700518400, temp: { max: 24, min: 14 }, weather: [{ description: 'Storm', icon: '11d' }], pop: 0.9 },
            ],
            alerts: [],
        };
        mockFetchOnce(payload, true);
        const res: any = await api.getWeather(-33.8688, 151.2093);
        expect(fetch).toHaveBeenCalledTimes(1);
        // verify response shape
        expect(res).toEqual({
            success: true,
            data: res.data
        });
        // forecast is limited to 5 days
        expect(res.data.forecast.forecastday).toHaveLength(5);
    });

    it('returns correct error response shape', async () => { // note: specific errors are tested in helpers.test.ts
        mockFetchOnce({ cod: 499 }, false);
        const res: any = await api.getWeather(-33.8688, 151.2093, 'Sydney');
        expect(res).toEqual({
            success: false,
            error: {
                code: expect.any(Number),
                message: expect.any(String)
            }
        });
        expect(res.error.message.trim().length).toBeGreaterThan(0); // message should not be empty
    });

    it('handles missing daily property gracefully', async () => {
        const payload = {
            lat: -33.8688,
            lon: 151.2093,
            timezone: 'Australia/Sydney',
            timezone_offset: 36000,
            current: {
                temp: 23,
                wind_gust: 12,
                wind_deg: 45,
                humidity: 60,
                feels_like: 24,
                uvi: 6,
                weather: [{ description: 'Clear', icon: '01d', id: 800 }],
            },
            alerts: [],
        };
        mockFetchOnce(payload, true);
        const res: any = await api.getWeather(-33.8688, 151.2093);
        expect(res.success).toBe(true);
        expect(res.data).toBeDefined();
    });
});

describe('searchLocations', () => {

    it("maps meta results to display items with correct ID's and formatted names", async () => {
        const getCityMetaSpy = jest.spyOn(api, 'getCityMeta').mockResolvedValue({
            success: true,
            data: [
                { name: 'Sydney', lat: -33.86, lon: 151.21, country: 'AU', state: 'NSW' },
                { name: 'Melbourne', lat: -37.81, lon: 144.96, country: 'AU', state: undefined },
            ],
        } as any);
        const res: any = await api.searchLocations('syd');
        expect(getCityMetaSpy).toHaveBeenCalledWith('syd', 5);
        expect(res.success).toBe(true);
        expect(Array.isArray(res.data)).toBe(true);
        expect(res.data).toHaveLength(2);
        expect(res.data[0]).toEqual({
            id: 'uuid-123',
            name: 'Sydney, NSW, AU',
            lat: -33.86,
            lon: 151.21,
            country: 'AU',
            state: 'NSW',
        });
        expect(res.data[1]).toEqual({
            id: 'uuid-123',
            name: 'Melbourne, AU',
            lat: -37.81,
            lon: 144.96,
            country: 'AU',
            state: undefined,
        });
    });

    it('returns correct error response shape when getCityMeta dependency fails', async () => {
        jest.spyOn(api, 'getCityMeta').mockResolvedValue({
            success: false,
            error: { code: 499, message: 'Custom error message' },
        } as any);
        const res: any = await api.searchLocations('Nowhere');
        expect(res).toEqual({
            success: false,
            error: {
                code: expect.any(Number),
                message: expect.any(String),
            },
        });
        expect(res.error.message.trim().length).toBeGreaterThan(0); // message should not be empty
    });

});

describe('transformWeatherData', () => {

    it('maps OpenWeather payload to WeatherData with forecast & alerts', () => {
        const cityName = 'Sydney'
        const payload: any = {
            lat: -33.8688,
            lon: 151.2093,
            timezone: 'Australia/Sydney',
            timezone_offset: 36000,
            current: {
                temp: 23,
                feels_like: 24,
                weather: [{ description: 'Clear', icon: '01d', id: 800 }],
                wind_gust: 12,
                wind_deg: 45,
                humidity: 60,
                uvi: 6,
            },
            daily: [
                { dt: 1700000000, temp: { max: 30, min: 20 }, weather: [{ description: 'Sunny', icon: '02d' }], pop: 0.3 },
                { dt: 1700086400, temp: { max: 28, min: 18 }, weather: [{ description: 'Cloudy', icon: '03d' }], pop: 0.1 },
            ],
            alerts: [
                {
                    event: 'Severe Thunderstorm Warning',
                    severity: 'severe',
                    urgency: 'immediate',
                    areas: 'Sydney Metro',
                    description: 'Damaging winds possible.',
                },
            ],
        };
        const res = api.transformWeatherData(payload, cityName);
        // location
        expect(res.location).toEqual({
            name: 'Sydney',
            country: 'Australia',
            lat: -33.8688,
            lon: 151.2093,
        });
        // current
        expect(res.current).toEqual(expect.objectContaining({
            temp_c: 23,
            condition: {
                text: 'Clear',
                icon: 'https://img.example.test/img/wn/01d@2x.png',
                code: 800,
            },
            wind_kph: 12,
            wind_dir: 'NE',
            humidity: 60,
            feelslike_c: 24,
            uv: 6,
        }));
        expect(res.current.temp_f).toBeCloseTo(73.4, 1);
        expect(res.current.feelslike_f).toBeCloseTo(75.2, 1);
        // forecast
        expect(res.forecast?.forecastday).toHaveLength(2);
        expect(res.forecast?.forecastday[0]).toEqual({
            date: new Date(1700000000 * 1000).toISOString().split('T')[0],
            day: {
                maxtemp_c: 30,
                mintemp_c: 20,
                condition: {
                    text: 'Sunny',
                    icon: 'https://img.example.test/img/wn/02d@2x.png',
                },
                daily_chance_of_rain: 30
            },
        });
        // alerts
        expect(res.alerts?.alert[0]).toEqual({
            headline: 'Severe Thunderstorm Warning',
            severity: 'severe',
            urgency: 'immediate',
            areas: 'Sydney Metro',
            desc: 'Damaging winds possible.',
            effective: '',
            expires: '',
        });
    });
});

describe('getWeatherMapUrl', () => {
    it('returns a tile URL when OK', async () => {
        mockFetchOnce({}, true);
        const res: any = await api.getWeatherMapUrl(-33.86, 151.21, 3, 'precipitation_new');
        expect(res.success).toBe(true);
        expect(res.data).toMatch(/\/map\/precipitation_new\/3\/\d+\/\d+\.png/);
        expect(res.data).toContain('?appid=');
    });

    it('returns correct error response shape', async () => {
        const mockResponse = {
            ok: false,
            json: jest.fn().mockResolvedValue({ cod: 499, message: 'Error' })
        };
        mockFetch.mockResolvedValue(mockResponse as any);
        const res: any = await api.getWeatherMapUrl(0, 0, 3, 'clouds_new');
        expect(res).toEqual({
            success: false,
            error: {
                code: expect.any(Number),
                message: expect.any(String)
            }
        });
        expect(res.error.message.trim().length).toBeGreaterThan(0);
    });
});

describe('weather data cache helpers', () => {

    it('stores and retrieves unexpired data', () => {
        const key = 'test-key';
        const data = { temp: 25 };
        api.cacheWeatherData(key, data, 30);
        const cached = api.getCachedWeatherData(key);
        expect(cached).toEqual(data);
        // verify storage shape
        const raw = JSON.parse(localStorage.getItem(key) as string);
        expect(raw).toHaveProperty('data');
        expect(raw).toHaveProperty('expiry');
        expect(typeof raw.expiry).toBe('number');
    });

    it('returns null and removes data when expired', () => {
        const key = 'expired-key';
        const data = { temp: 18 };
        api.cacheWeatherData(key, data, 1);
        jest.advanceTimersByTime(2 * 60 * 1000);
        const cached = api.getCachedWeatherData(key);
        expect(cached).toBeNull();
        expect(localStorage.getItem(key)).toBeNull();
    });

    it('returns null if no data stored for key', () => {
        expect(api.getCachedWeatherData('missing-key')).toBeNull();
    });
});

