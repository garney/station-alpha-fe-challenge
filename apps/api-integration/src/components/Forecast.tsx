import { WeatherData } from '../App';
import { formatNumber } from './../lib/helpers'


interface ForecastProps {
  weatherData: WeatherData;
}

export const Forecast = ({ weatherData }: ForecastProps) => {
  // Check if forecast data exists
  if (!weatherData.forecast || !weatherData.forecast.forecastday) {
    return (
      <div className="forecast-container">
        <h3>Forecast</h3>
        <p className="no-forecast">No forecast data available</p>
      </div>
    );
  }

  // Format date to show day of week
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  return (
    <div className="forecast-container">
      <h3>5-Day Forecast</h3>
      
      <div className="forecast-cards">
        {weatherData.forecast.forecastday.map((day, index) => (
          <div key={index} className="forecast-day">
            <h4>{formatDate(day.date)}</h4>
            <img 
              src={day.day.condition.icon} 
              alt={day.day.condition.text} 
              className="forecast-icon"
              aria-hidden="true"
            />
            <div className="forecast-temps">
              <span className="max-temp">{Math.round(day.day.maxtemp_c)}°</span>
              <span className="min-temp">{Math.round(day.day.mintemp_c)}°</span>
            </div>
            <p className="forecast-condition">{day.day.condition.text}</p>
            <p className="rain-chance">
              <span className="rain-icon" aria-hidden="true">💧</span>
              {formatNumber(day.day.daily_chance_of_rain)}%
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
