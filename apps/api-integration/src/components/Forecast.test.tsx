import React from 'react';
import { render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Forecast } from './Forecast';
import { formatNumber } from '../lib/helpers';

const forecastData = (overrides: Partial<any> = {}) => ({
  location: {
    name: 'Sydney',
    country: 'Australia',
    lat: -33.86,
    lon: 151.21,
  },
  current: {
    temp_c: 20,
    temp_f: 68,
    condition: { text: 'Sunny', icon: 'icon.png', code: 1000 },
    wind_kph: 10,
    wind_dir: 'N',
    humidity: 40,
    feelslike_c: 19,
    feelslike_f: 66.2,
    uv: 5,
    last_updated: '2025-09-01 10:00',
  },
  forecast: {
    forecastday: [
      {
        date: '2025-09-01',
        day: {
          maxtemp_c: 23.6,
          mintemp_c: 12.2,
          condition: {
            text: 'Partly cloudy',
            icon: 'https://cdn.weatherapi.com/weather/64x64/day/116.png',
            code: 116,
          },
          daily_chance_of_rain: 47,
        },
      },
      {
        date: '2025-09-02',
        day: {
          maxtemp_c: 18.4,
          mintemp_c: 9.6,
          condition: {
            text: 'Light rain',
            icon: 'https://cdn.weatherapi.com/weather/64x64/day/296.png',
            code: 296,
          },
          daily_chance_of_rain: 80,
        },
      },
    ],
  },
  ...overrides,
});

describe('Forecast component tests', () => {

  it('renders an empty state when no forecast data is present', () => {
    const data = forecastData({ forecast: { forecastday: undefined } });
    render(<Forecast weatherData={data} />);
    expect(screen.getByText('Forecast')).toBeInTheDocument();
    expect(screen.getByText('No forecast data available')).toBeInTheDocument();
  });

  it('renders the forecast header and cards for each forecast day', () => {
    const data = forecastData();
    render(<Forecast weatherData={data} />);
    expect(screen.getByRole('heading', { name: /5-Day Forecast/i })).toBeInTheDocument();
    const dayHeadings = screen.getAllByRole('heading', { level: 4 });
    expect(dayHeadings).toHaveLength(2);
  });

  it('renders weekday, rounded temps, condition, icon, and rain chance for first day', () => {
    const data = forecastData();
    render(<Forecast weatherData={data} />);
    const monHeading = screen.getByRole('heading', { name: 'Mon' });
    const card = monHeading.closest('.forecast-day') as HTMLElement;
    // temperature
    expect(within(card).getByText('24°')).toBeInTheDocument();
    expect(within(card).getByText('12°')).toBeInTheDocument();
    // text
    expect(within(card).getByText('Partly cloudy')).toBeInTheDocument();
    // image
    const img = within(card).getByAltText('Partly cloudy') as HTMLImageElement;
    expect(img).toHaveAttribute('src', 'https://cdn.weatherapi.com/weather/64x64/day/116.png');
    expect(img).toHaveAttribute('alt', 'Partly cloudy');
    expect(img).toHaveAttribute('aria-hidden', 'true');
    // rain
    const formatted = formatNumber(47);
    const rain = within(card).getByText((_, node) => !!node && node.classList.contains('rain-chance'));
    expect(rain).toHaveTextContent(`${formatted}%`);
  });

  it('renders all forecast days with unique content', () => {
    const data = forecastData();
    render(<Forecast weatherData={data} />);
    expect(screen.getByText('Light rain')).toBeInTheDocument();
    const day2Heading = screen.getByRole('heading', { name: 'Tue' });
    const day2Card = day2Heading.closest('.forecast-day') as HTMLElement;
    const rain2 = within(day2Card).getByText((_, node) => !!node && node.classList.contains('rain-chance'));
    expect(rain2).toHaveTextContent(`${formatNumber(80)}%`);
  });
});
