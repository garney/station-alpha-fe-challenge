import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { CurrentWeather } from "./CurrentWeather";
import type { WeatherData } from "../App";
import { cleanText } from "../lib/helpers";

const baseWeatherData: WeatherData = {
    location: {
        name: "New_York",
        country: "US",
        lat: 40.7128,
        lon: -74.006,
    },
    current: {
        temp_c: 22.6,      
        temp_f: 72.68,     
        feelslike_c: 21.9, 
        feelslike_f: 71.42,
        condition: {
            text: "Partly cloudy",
            icon: "https://example.com/icon.png",
            code: 1003,
        },
        wind_kph: 13,
        wind_dir: "NE",
        humidity: 68,
        uv: 5,
    },
};

describe("currentWeather component test", () => {

    it("renders location name and country", () => {
        render(<CurrentWeather weatherData={baseWeatherData} />);
        expect(screen.getByRole("heading", { level: 2 }))
            .toHaveTextContent(cleanText(baseWeatherData.location.name));
        expect(screen.getByText("US")).toBeInTheDocument();
    });

    it("renders weather condition text and temperature", () => {
        render(<CurrentWeather weatherData={baseWeatherData} />);
        expect(screen.getByText("23")).toBeInTheDocument();
        expect(screen.getByText("°C")).toBeInTheDocument();
        expect(screen.getByText("Partly cloudy")).toBeInTheDocument();
    });

    it("renders Feels Like, Wind, Humidity, UV Index", () => {
        render(<CurrentWeather weatherData={baseWeatherData} />);
        expect(screen.getByText("Feels Like")).toBeInTheDocument();
        expect(screen.getByText("22°C")).toBeInTheDocument();
        expect(screen.getByText("Wind")).toBeInTheDocument();
        expect(screen.getByText("13 km/h (NE)")).toBeInTheDocument();
        expect(screen.getByText("Humidity")).toBeInTheDocument();
        expect(screen.getByText("68%")).toBeInTheDocument();
        expect(screen.getByText("UV Index")).toBeInTheDocument();
        expect(screen.getByText("5")).toBeInTheDocument();
    });

    it('renders a weather icon with correct src and alt, and sets aria-hidden="true"', () => {
        const { container } = render(<CurrentWeather weatherData={baseWeatherData} />);
        const img = container.querySelector("img.weather-icon") as HTMLImageElement;
        expect(img).toBeTruthy();
        expect(img).toHaveAttribute("src", baseWeatherData.current.condition.icon);
        expect(img).toHaveAttribute("alt", baseWeatherData.current.condition.text);
        expect(img).toHaveAttribute("aria-hidden", "true");
    });

    it('shows the last updated text', () => {
        render(<CurrentWeather weatherData={baseWeatherData} />);
        expect(screen.getByText(/Last updated:/i)).toBeInTheDocument();
    });
});
