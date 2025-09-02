import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface LeafletMapProps {
    lat: number;
    lon: number;
    zoom: number;
    mapType: WeatherLayer;
    onLocationSelect: (lat: number, lon: number) => void;
}

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

export const LeafletMap: React.FC<LeafletMapProps> = ({
    lat,
    lon,
    zoom,
    mapType,
    onLocationSelect
}) => {
    const mapRef = useRef<L.Map | null>(null);
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const weatherLayerRef = useRef<L.TileLayer | null>(null);

    useEffect(() => {
        if (!mapContainerRef.current) return;

        // Initialize map
        mapRef.current = L.map(mapContainerRef.current).setView([lat, lon], zoom);

        // Add OpenStreetMap base layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
        }).addTo(mapRef.current);

        // Add click handler for location selection
        mapRef.current.on('click', (e: L.LeafletMouseEvent) => {
            onLocationSelect(e.latlng.lat, e.latlng.lng);
        });

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (!mapRef.current) return;

        // Remove existing weather layer
        if (weatherLayerRef.current) {
            mapRef.current.removeLayer(weatherLayerRef.current);
        }

        // Add new weather layer
        weatherLayerRef.current = L.tileLayer(
            `https://tile.openweathermap.org/map/${mapType}/{z}/{x}/{y}.png?appid=${API_KEY}`,
            {
                maxZoom: 19,
                opacity: 0.7,
            }
        ).addTo(mapRef.current);

    }, [mapType]);

    useEffect(() => {
        if (!mapRef.current) return;
        mapRef.current.setView([lat, lon], zoom);
    }, [lat, lon, zoom]);

    return (
        <div
            ref={mapContainerRef}
            style={{ height: '400px', width: '100%', borderRadius: '8px' }}
        />
    );
};