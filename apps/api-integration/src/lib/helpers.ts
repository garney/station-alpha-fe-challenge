interface APIerror {
    '400': string;
    '401': string;
    '404': string;
    '429': string;
    '5xx': string;
}

export interface ErrorResponse {
    success: false;
    error: {
        code: string | number;
        message: string;
    };
}

export const getLocation = (cityCountry: string) => {
    const [country, city] = cityCountry.split('/');
    return { city, country };
};

export const celsiusToFahrenheit = (celsius: number) => {
    return Number((celsius * 9) / 5 + 32);
};

export const fahrenheitToCelsius = (fahrenheit: number): number => {
    return Number(((fahrenheit - 32) * 5) / 9);
};

export const getWindDirection = (degrees: number): string => {
    degrees = degrees % 360;
    if (degrees < 0) degrees += 360;
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
}

export const cleanText = (name: string): string => {
    return name.replace(/_/g, " ");
};

export const getErrorMessage = (code: number): string => {
    const errorMessages: APIerror = {
        '400': 'Bad request, some fields are invalid',
        '401': 'Unauthorized, please add or refresh your API key',
        '404': 'No data found for the location',
        '429': 'Rate limited, too many requests, please wait 30 seconds & retry later',
        '5xx': 'Server error problem, please try again shortly'
    };
    // handle 400 errors (mapped or fallback)
    if (code >= 400 && code <= 499) {
        const msg = errorMessages[code.toString() as keyof APIerror];
        console.log(msg)
        return msg ?? 'Unknown error';
    }
    // handle 500 errors
    if (code >= 500 && code <= 599) {
        console.log(errorMessages['5xx'])
        return errorMessages['5xx'];
    }
    // everything else
    const error = 'Unknown error'
    console.log(error)
    return error
};

export const getCoordsFromLatLon = (lat: number, lon: number, zoom: number) => {
    const n = 1 << zoom, max = 85.05112878 - 1e-7;
    const φ = (Math.max(-max, Math.min(max, lat)) * Math.PI) / 180;
    const λ = ((lon + 180) % 360 + 360) % 360;
    const x = Math.floor((λ / 360) * n);
    const y = Math.floor(((1 - Math.log(Math.tan(φ) + 1 / Math.cos(φ)) / Math.PI) / 2) * n);
    return { x: Math.min(n - 1, Math.max(0, x)), y: Math.min(n - 1, Math.max(0, y)) };
};

export const formatNumber = (num: number): number => {
    return Number(num.toFixed(2));
};

export const setRateLimitExpiry = (keyName: string, cooldown: number) => {
    const expiry = Date.now() + cooldown;
    localStorage.setItem(keyName, expiry.toString());
    setTimeout(() => {
        const value = localStorage.getItem(keyName);
        if (value && Number(value) <= Date.now()) {
            localStorage.removeItem(keyName);
        }
    }, cooldown + 100);
}

export const getRateLimitExpiry = (keyName: string) => {
    const value = localStorage.getItem(keyName);
    if (!value) return 0;
    const expiry = Number(value);
    if (Date.now() > expiry) {
        localStorage.removeItem(keyName);
        return 0;
    }
    return expiry;
}