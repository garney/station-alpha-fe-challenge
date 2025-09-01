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
    const c = parseFloat(celsius);
    return Number((c * 9 / 5) + 32);
};

export const fahrenheitToCelsius = (fahrenheit: number): number => {
    const f = parseFloat(fahrenheit);
    return Number((f - 32) * 5 / 9);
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

export const getErrorMessage = (code: string): ErrorResponse => {
    const errorMessages: APIerror = {
        '400': 'Bad request, some fields are invalid',
        '401': 'Unauthorized, add or refresh your API key',
        '404': 'No data found for the location',
        '429': 'Rate limited, too many requests, wait and retry later',
        '5xx': 'Server error problem, try again shortly'
    };
    const numericCode = parseInt(code, 10);
    if (!isNaN(numericCode) && numericCode >= 500 && numericCode <= 599) {
        // standardise response
        const fail = {
            success: false as const,
            error: {
                code: code,
                message: errorMessages['5xx']
            }
        }
        return fail
    }
    // standardise response
    const fail = {
        success: false as const,
        error: {
            code: code,
            message: errorMessages[code as keyof APIerror] ?? 'Unknown error'
        }
    }
    return fail
};
