import { getLocation, celsiusToFahrenheit, fahrenheitToCelsius, getWindDirection, cleanText, getErrorMessage, getCoordsFromLatLon, formatNumber, setRateLimitExpiry, getRateLimitExpiry } from "./helpers";

describe("getLocation helper", () => {

    it("splits 'Country/City' into parts", () => {
        expect(getLocation("Australia/Sydney")).toEqual({ country: "Australia", city: "Sydney" });
        expect(getLocation("USA/New_York")).toEqual({ country: "USA", city: "New_York" });
    });

    it("behaves predictably without a slash", () => {
        expect(getLocation("Sydney")).toEqual({ country: "Sydney", city: undefined as any });
    });
});

describe("temperature conversion helpers", () => {

    it("converts Celsius to Fahrenheit", () => {
        expect(celsiusToFahrenheit(0)).toBeCloseTo(32, 5);
        expect(celsiusToFahrenheit(100)).toBeCloseTo(212, 5);
        expect(celsiusToFahrenheit(-40)).toBeCloseTo(-40, 5);
    });

    it("converts Fahrenheit to Celsius", () => {
        expect(fahrenheitToCelsius(32)).toBeCloseTo(0, 5);
        expect(fahrenheitToCelsius(212)).toBeCloseTo(100, 5);
        expect(fahrenheitToCelsius(-40)).toBeCloseTo(-40, 5);
    });
});

describe("getWindDirection helper", () => {

    it("maps principal directions correctly", () => {
        expect(getWindDirection(0)).toBe("N");
        expect(getWindDirection(45)).toBe("NE");
        expect(getWindDirection(90)).toBe("E");
        expect(getWindDirection(135)).toBe("SE");
        expect(getWindDirection(180)).toBe("S");
        expect(getWindDirection(225)).toBe("SW");
        expect(getWindDirection(270)).toBe("W");
        expect(getWindDirection(315)).toBe("NW");
        expect(getWindDirection(360)).toBe("N");
    });

    it("normalizes angles out of range", () => {
        expect(getWindDirection(-10)).toBe("N");
        expect(getWindDirection(361)).toBe("N");
        expect(getWindDirection(719)).toBe("N");
    });

    it("handles boundary rounding", () => {
        expect(getWindDirection(22.5)).toBe("NE");
        expect(getWindDirection(67.5)).toBe("E");
        expect(getWindDirection(112.5)).toBe("SE");
    });
});

describe("cleanText helper", () => {

    it("replaces underscores with spaces", () => {
        expect(cleanText("New_York")).toBe("New York");
        expect(cleanText("Rio_de_Janeiro")).toBe("Rio de Janeiro");
        expect(cleanText("No_Underscores__Here")).toBe("No Underscores  Here");
        expect(cleanText("Plain")).toBe("Plain");
    });
});

describe("getErrorMessage helper", () => {

    const logSpy = jest.spyOn(console, "log").mockImplementation(() => { });
    afterAll(() => logSpy.mockRestore());

    it("returns mapped 4xx mesags", () => {
        expect(getErrorMessage(400)).toBe("Bad request, some fields are invalid");
        expect(getErrorMessage(401)).toBe("Unauthorized, please add or refresh your API key");
        expect(getErrorMessage(404)).toBe("No data found for the location");
        expect(getErrorMessage(429)).toBe("Rate limited, too many requests, please wait 30 seconds & retry later");
    });

    it("returns 5xx for any 500–599 code", () => {
        expect(getErrorMessage(500)).toBe("Server error problem, please try again shortly");
        expect(getErrorMessage(503)).toBe("Server error problem, please try again shortly");
        expect(getErrorMessage(599)).toBe("Server error problem, please try again shortly");
    });

    it("returns 'Unknown error' for anything else", () => {
        expect(getErrorMessage(418)).toBe("Unknown error");
        expect(getErrorMessage(911)).toBe("Unknown error");
        expect(getErrorMessage(100)).toBe("Unknown error");
    });
});

describe("getCoordsFromLatLon helper", () => {

    it("returns (0,0) for lat/lon 0,0 at zoom 0", () => {
        expect(getCoordsFromLatLon(0, 0, 0)).toEqual({ x: 0, y: 0 });
    });

    it("handles world bounds at zoom 1", () => {
        expect(getCoordsFromLatLon(0, -180, 1).x).toBe(0);
        const n = Math.pow(2, 1);
        expect(getCoordsFromLatLon(0, 179.999, 1).x).toBe(n - 1);
    });

    it("results are within tile grid range", () => {
        const z = 5;
        const n = Math.pow(2, z);
        const { x, y } = getCoordsFromLatLon(40.7128, -74.006, z);
        expect(x).toBeGreaterThanOrEqual(0);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThan(n);
        expect(y).toBeLessThan(n);
    });
});

describe("formatNumber helper", () => {

    it("rounds to 2 decimals and returns a number", () => {
        expect(formatNumber(3.14159)).toBe(3.14);
        expect(formatNumber(2.345)).toBe(2.35);
        expect(formatNumber(-1.234)).toBe(-1.23);
        expect(typeof formatNumber(1.2)).toBe("number");
    });
});

describe('rate limit helpers', () => {
    
    const KEY = 'apiRateLimit';

    beforeEach(() => {
        localStorage.clear();
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2025-01-01T00:00:00Z'));
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    test('setRateLimitExpiry should set a future expiry in localStorage', () => {
        setRateLimitExpiry(KEY, 1000);
        const stored = localStorage.getItem(KEY);
        expect(stored).not.toBeNull();
        const expiry = Number(stored);
        expect(expiry).toBeGreaterThan(Date.now());
        expect(expiry).toBeLessThanOrEqual(Date.now() + 1000);
    });

    test('getRateLimitExpiry should return expiry if not expired', () => {
        setRateLimitExpiry(KEY, 2000);
        const expiry = getRateLimitExpiry(KEY);
        expect(expiry).toBeGreaterThan(Date.now());
        expect(localStorage.getItem(KEY)).not.toBeNull();
    });

    test('getRateLimitExpiry should remove and return 0 if expired', () => {
        setRateLimitExpiry(KEY, 1000);
        jest.advanceTimersByTime(1500);
        jest.setSystemTime(Date.now() + 1500);
        const expiry = getRateLimitExpiry(KEY);
        expect(expiry).toBe(0);
        expect(localStorage.getItem(KEY)).toBeNull();
    });

    test('setRateLimitExpiry should auto-remove after cooldown + 100ms', () => {
        setRateLimitExpiry(KEY, 1000);
        expect(localStorage.getItem(KEY)).not.toBeNull();
        jest.advanceTimersByTime(1000);
        expect(localStorage.getItem(KEY)).not.toBeNull();
        jest.advanceTimersByTime(200);
        expect(localStorage.getItem(KEY)).toBeNull();
    });

    test('getRateLimitExpiry should return 0 if no value exists', () => {
        const expiry = getRateLimitExpiry(KEY);
        expect(expiry).toBe(0);
    });
});