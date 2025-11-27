import { useEffect, useMemo, useState } from 'react';
import SearchBar from './components/SearchBar.jsx';
import WeatherCard from './components/WeatherCard.jsx';
import ForecastList from './components/ForecastList.jsx';
import sampleWeather from './data/sampleWeather.json';
import './App.css';

const DEFAULT_CITY = 'Toronto';

const weatherCodeMap = {
  0: { label: 'Clear sky', icon: '01d' },
  1: { label: 'Mainly clear', icon: '02d' },
  2: { label: 'Partly cloudy', icon: '03d' },
  3: { label: 'Overcast', icon: '04d' },
  45: { label: 'Foggy', icon: '50d' },
  48: { label: 'Depositing rime fog', icon: '50d' },
  51: { label: 'Light drizzle', icon: '09d' },
  53: { label: 'Drizzle', icon: '09d' },
  55: { label: 'Dense drizzle', icon: '09d' },
  56: { label: 'Freezing drizzle', icon: '13d' },
  57: { label: 'Freezing drizzle', icon: '13d' },
  61: { label: 'Light rain', icon: '10d' },
  63: { label: 'Rain', icon: '10d' },
  65: { label: 'Heavy rain', icon: '10d' },
  66: { label: 'Freezing rain', icon: '13d' },
  67: { label: 'Freezing rain', icon: '13d' },
  71: { label: 'Snow fall', icon: '13d' },
  73: { label: 'Snow', icon: '13d' },
  75: { label: 'Heavy snow', icon: '13d' },
  77: { label: 'Snow grains', icon: '13d' },
  80: { label: 'Rain showers', icon: '09d' },
  81: { label: 'Rain showers', icon: '09d' },
  82: { label: 'Heavy showers', icon: '09d' },
  85: { label: 'Snow showers', icon: '13d' },
  86: { label: 'Snow showers', icon: '13d' },
  95: { label: 'Thunderstorms', icon: '11d' },
  96: { label: 'Thunderstorms with hail', icon: '11d' },
  99: { label: 'Thunderstorms with hail', icon: '11d' },
};

const kelvinToCelsius = (value) => Math.round(value - 273.15);

const getWeatherMeta = (code, fallbackIcon = '01d', fallbackLabel = 'Weather update') =>
  weatherCodeMap[code] ?? { label: fallbackLabel, icon: fallbackIcon };

const mapSampleData = (data) => {
  const currentMeta = {
    label: data.weather?.[0]?.description ?? 'Clear sky',
    icon: data.weather?.[0]?.icon ?? '01d',
  };

  const country = data.sys?.country ? `, ${data.sys.country}` : '';
  const current = {
    city: `${data.name}${country}`,
    temperature: kelvinToCelsius(data.main.temp),
    feelsLike: kelvinToCelsius(data.main.feels_like ?? data.main.temp),
    minTemp: kelvinToCelsius(data.main.temp_min),
    maxTemp: kelvinToCelsius(data.main.temp_max),
    humidity: data.main.humidity,
    pressure: data.main.pressure,
    windSpeed: Math.round((data.wind?.speed ?? 0) * 3.6),
    description: currentMeta.label,
    icon: currentMeta.icon,
    timezone: 'America/Toronto',
    updatedAt: Date.now(),
    coordinates: {
      lat: data.coord.lat,
      lon: data.coord.lon,
    },
  };

  const forecast = Array.from({ length: 5 }).map((_, index) => {
    const date = new Date(Date.now() + index * 24 * 60 * 60 * 1000);
    return {
      date: date.toISOString(),
      minTemp: kelvinToCelsius(data.main.temp_min) - index,
      maxTemp: kelvinToCelsius(data.main.temp_max) + index,
      description: currentMeta.label,
      icon: currentMeta.icon,
    };
  });

  return { current, forecast };
};

const mapOpenMeteo = (geo, weatherPayload) => {
  const { current_weather: currentWeather, hourly, daily } = weatherPayload;
  const meta = getWeatherMeta(currentWeather.weathercode);

  const matchIndex = hourly.time.findIndex((time) => time === currentWeather.time);
  const humidity =
    matchIndex >= 0 ? hourly.relativehumidity_2m[matchIndex] : hourly.relativehumidity_2m[0];
  const pressure = matchIndex >= 0 ? hourly.pressure_msl[matchIndex] : hourly.pressure_msl[0];

  const current = {
    city: geo.country ? `${geo.name}, ${geo.country}` : geo.name,
    temperature: currentWeather.temperature,
    feelsLike: currentWeather.temperature,
    minTemp: daily.temperature_2m_min[0],
    maxTemp: daily.temperature_2m_max[0],
    humidity,
    pressure: Math.round(pressure),
    windSpeed: Math.round(currentWeather.windspeed),
    description: meta.label,
    icon: meta.icon,
    timezone: weatherPayload.timezone,
    updatedAt: currentWeather.time,
    coordinates: {
      lat: geo.latitude,
      lon: geo.longitude,
    },
  };

  const forecast = daily.time.slice(0, 5).map((date, index) => {
    const dayMeta = getWeatherMeta(daily.weathercode[index], meta.icon, meta.label);
    return {
      date,
      minTemp: daily.temperature_2m_min[index],
      maxTemp: daily.temperature_2m_max[index],
      description: dayMeta.label,
      icon: dayMeta.icon,
    };
  });

  return { current, forecast };
};

const App = () => {
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [lastSearch, setLastSearch] = useState(DEFAULT_CITY);
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFallback, setIsFallback] = useState(false);

  const fetchWeather = async (cityName = DEFAULT_CITY) => {
    setLoading(true);
    setError(null);
    setIsFallback(false);
    try {
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityName,
        )}&count=1&language=en&format=json`,
      );

      if (!geoResponse.ok) {
        throw new Error('Unable to locate that city.');
      }

      const geoJson = await geoResponse.json();
      if (!geoJson.results?.length) {
        throw new Error('City not found. Try another search.');
      }

      const location = geoJson.results[0];
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${
          location.longitude
        }&current_weather=true&hourly=temperature_2m,relativehumidity_2m,pressure_msl&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=${
          location.timezone ?? 'auto'
        }`,
      );

      if (!weatherResponse.ok) {
        throw new Error('Unable to download weather details.');
      }

      const weatherJson = await weatherResponse.json();
      const parsed = mapOpenMeteo(location, weatherJson);
      setWeather(parsed.current);
      setForecast(parsed.forecast);
      setIsFallback(false);
      setLastSearch(cityName);
    } catch (fetchError) {
      console.error(fetchError);
      setError(fetchError.message ?? 'Unexpected error. Showing cached weather.');
      const parsedSample = mapSampleData(sampleWeather);
      setWeather(parsedSample.current);
      setForecast(parsedSample.forecast);
      setIsFallback(true);
      setLastSearch(DEFAULT_CITY);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(DEFAULT_CITY);
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!query.trim()) {
      return;
    }
    fetchWeather(query.trim());
  };

  const headline = useMemo(() => {
    if (!weather) {
      return 'Loading weather…';
    }
    return `Weather update for ${weather.city}`;
  }, [weather]);

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <p className="eyebrow">COMP 3123 · Lab Test 2</p>
          <h1>{headline}</h1>
          <p className="subtitle">
            Search for any city worldwide. The app fetches real-time data from Open-Meteo and uses
            the provided sample JSON file whenever offline.
          </p>
        </div>
        <SearchBar value={query} onChange={setQuery} onSubmit={handleSubmit} loading={loading} />
      </header>

      <main className="app__grid">
        {loading && (
          <div className="glass-panel placeholder">
            <p>Fetching the latest weather…</p>
          </div>
        )}

        {!loading && weather && (
          <>
            <WeatherCard
              weather={weather}
              onRefresh={() => fetchWeather(lastSearch)}
              loading={loading}
              isFallback={isFallback}
            />
            <ForecastList items={forecast} />
          </>
        )}

        {!loading && !weather && (
          <div className="glass-panel placeholder">
            <p>Unable to display weather right now.</p>
          </div>
        )}
      </main>

      {error && (
        <div className="error-banner">
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

export default App;
