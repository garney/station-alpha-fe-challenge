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