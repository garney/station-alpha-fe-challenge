import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { WeatherAlerts } from './WeatherAlerts';
import { WeatherData } from '../App';

describe('WeatherAlerts component tests', () => {

  const baseWeatherData: WeatherData = {
    location: { name: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093 },
    current: {
      temp_c: 20,
      temp_f: 68,
      condition: { text: 'Clear', icon: '', code: 1000 },
      wind_kph: 10,
      wind_dir: 'N',
      humidity: 50,
      feelslike_c: 19,
      feelslike_f: 66.2,
      uv: 5
    },
    forecast: { forecastday: [] },
    alerts: undefined,
  };

  it('renders empty state when alerts are missing', () => {
    render(<WeatherAlerts weatherData={{ ...baseWeatherData, alerts: undefined }} />);
    expect(screen.getByText(/No active weather alerts/i)).toBeInTheDocument();
  });

  it('renders empty state when alerts array is empty', () => {
    render(<WeatherAlerts weatherData={{ ...baseWeatherData, alerts: { alert: [] } }} />);
    expect(screen.getByText(/No active weather alerts/i)).toBeInTheDocument();
  });

  it('renders a single alert with correct fields and severity badge style', () => {
    const data: WeatherData = {
      ...baseWeatherData,
      alerts: {
        alert: [
          {
            headline: 'Extreme Heat Warning',
            severity: 'Extreme',
            desc: 'Temperatures are expected to exceed 40°C.',
            areas: 'Sydney Metro',
            effective: '2025-09-03T00:00:00Z',
            expires: '2025-09-04T00:00:00Z',
            urgency: 'Immediate',
          },
        ],
      },
    };

    render(<WeatherAlerts weatherData={data} />);
    // headline
    expect(screen.getByRole('heading', { name: 'Extreme Heat Warning' })).toBeInTheDocument();
    // severity badge
    const severityBadge = screen.getByText('Extreme', { selector: 'span.alert-severity' });
    expect(severityBadge).toBeInTheDocument();
    expect(severityBadge).toHaveStyle({ backgroundColor: 'rgb(211, 47, 47)' });
    // description, areas and timing labels
    expect(screen.getByText(/Temperatures are expected to exceed 40°C/i)).toBeInTheDocument();
    expect(screen.getByText(/Sydney Metro/)).toBeInTheDocument();
    expect(screen.getByText(/Effective:/)).toBeInTheDocument();
    expect(screen.getByText(/Expires:/)).toBeInTheDocument();
    expect(screen.getByText(/Immediate/)).toBeInTheDocument();
  });

  it('renders weather severities', () => {
    const severities = ['Extreme', 'Severe', 'Moderate', 'Minor', 'Unknown'];
    severities.forEach((sev) => {
      const data: WeatherData = {
        ...baseWeatherData,
        alerts: {
          alert: [
            {
              headline: `${sev} Alert`,
              severity: sev,
              desc: 'test',
              areas: 'Test Area',
              effective: '2025-09-03T00:00:00Z',
              expires: '2025-09-04T00:00:00Z',
              urgency: 'Expected',
            },
          ],
        },
      };
      const { unmount } = render(<WeatherAlerts weatherData={data} />);
      expect(screen.getByRole('heading', { name: `${sev} Alert` })).toBeInTheDocument();
      expect(screen.getByText(sev, { selector: 'span.alert-severity' })).toBeInTheDocument();
      unmount();
    });
  });
});
