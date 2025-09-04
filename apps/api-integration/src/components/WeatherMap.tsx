import { useState } from 'react';
import { WeatherData } from '../App';
import { LeafletMap } from './LeafletMap';
import type { WeatherLayer } from '../services/weatherApi'

interface WeatherMapProps {
    weatherData: WeatherData;
    onLocationSelect: (lat: number, lon: number, name?: string) => void;
}

export const WeatherMap = ({ weatherData, onLocationSelect }: WeatherMapProps) => {
    const [mapType, setMapType] = useState<WeatherLayer>('precipitation_new');

    const lat = weatherData.location.lat;
    const lon = weatherData.location.lon;

    return (
        <div className="weather-map-container">
            <h3>Weather Map</h3>

            <div className="map-controls">
                <div className="map-type-selector">
                    <button
                        className={mapType === 'precipitation_new' ? 'active' : ''}
                        onClick={() => setMapType('precipitation_new')}
                    >
                        Precipitation
                    </button>
                    <button
                        className={mapType === 'clouds_new' ? 'active' : ''}
                        onClick={() => setMapType('clouds_new')}
                    >
                        Clouds
                    </button>
                    <button
                        className={mapType === 'temp_new' ? 'active' : ''}
                        onClick={() => setMapType('temp_new')}
                    >
                        Temperature
                    </button>
                    <button
                        className={mapType === 'wind_new' ? 'active' : ''}
                        onClick={() => setMapType('wind_new')}
                    >
                        Wind
                    </button>
                    <button
                        className={mapType === 'pressure_new' ? 'active' : ''}
                        onClick={() => setMapType('pressure_new')}
                    >
                        Pressure
                    </button>
                </div>
            </div>

            <LeafletMap
                lat={lat}
                lon={lon}
                zoom={10}
                mapType={mapType}
                onLocationSelect={onLocationSelect}
            />

            <div className="map-footer">
                <p>Map showing {mapType.replace('_new', '')} for {weatherData.location.name}, {weatherData.location.country}</p>
                <p className="map-coordinates">Lat: {lat.toFixed(4)}, Lon: {lon.toFixed(4)}</p>
                <p className="map-instructions">Click on the map to get weather for a specific location</p>
            </div>
        </div>
    );
};