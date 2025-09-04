import '@testing-library/jest-dom';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { WeatherMap } from './WeatherMap';
import { WeatherData } from '../App';

jest.mock('./LeafletMap', () => ({
    LeafletMap: ({ lat, lon, zoom, mapType, onLocationSelect }: any) => (
        <div data-testid="leaflet-map">
            <p>Lat: {lat}</p>
            <p>Lon: {lon}</p>
            <p>Zoom: {zoom}</p>
            <p>MapType: {mapType}</p>
            <button onClick={() => onLocationSelect(lat + 1, lon + 1)}>Mock Click</button>
        </div>
    )
}));

const mockWeatherData: WeatherData = {
    location: {
        name: 'Sydney',
        country: 'Australia',
        lat: -33.8688,
        lon: 151.2093,
    },
    current: {
        temp_c: 20,
        temp_f: 68,
        condition: { text: 'Sunny', icon: '', code: 1000 },
        wind_kph: 10,
        wind_dir: 'N',
        humidity: 50,
        feelslike_c: 20,
        feelslike_f: 68,
        uv: 5,
    },
    forecast: { forecastday: [] },
};

describe('WeatherMap component tests', () => {

    it('renders with initial precipitation map type', () => {
        render(<WeatherMap weatherData={mockWeatherData} onLocationSelect={jest.fn()} />);
        expect(screen.getByText(/Weather Map/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Precipitation/i })).toHaveClass('active');
        expect(screen.getByText(/Map showing precipitation for Sydney, Australia/i)).toBeInTheDocument();
        expect(screen.getByText(/Lat: -33.8688, Lon: 151.2093/i)).toBeInTheDocument();
    });

    it('switches map type when buttons are clicked', () => {
        render(<WeatherMap weatherData={mockWeatherData} onLocationSelect={jest.fn()} />);
        const cloudsBtn = screen.getByRole('button', { name: /Clouds/i });
        fireEvent.click(cloudsBtn);
        expect(cloudsBtn).toHaveClass('active');
        expect(screen.getByText(/Map showing clouds for Sydney, Australia/i)).toBeInTheDocument();
        expect(screen.getByText(/MapType: clouds_new/i)).toBeInTheDocument();
    });

    it('renders LeafletMap with correct props', () => {
        render(<WeatherMap weatherData={mockWeatherData} onLocationSelect={jest.fn()} />);
        const map = screen.getByTestId('leaflet-map');
        expect(map).toBeInTheDocument();
        expect(within(map).getByText(/Lat:\s*-33\.8688/)).toBeInTheDocument();
        expect(within(map).getByText(/Lon:\s*151\.2093/)).toBeInTheDocument();
        expect(within(map).getByText(/Zoom:\s*10/)).toBeInTheDocument();
        expect(within(map).getByText(/MapType:\s*precipitation_new/)).toBeInTheDocument();
    });

    it('calls onLocationSelect when LeafletMap mock button is clicked', () => {
        const mockOnLocationSelect = jest.fn();
        render(<WeatherMap weatherData={mockWeatherData} onLocationSelect={mockOnLocationSelect} />);
        fireEvent.click(screen.getByText(/Mock Click/i));
        expect(mockOnLocationSelect).toHaveBeenCalledWith(-32.8688, 152.2093);
    });
});
