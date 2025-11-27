import PropTypes from 'prop-types';

const formatDate = (value, timeZone) => {
  const date = value ? new Date(value) : new Date();
  return new Intl.DateTimeFormat('en-CA', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    timeZone,
  }).format(date);
};

const WeatherCard = ({ weather, onRefresh, loading, isFallback }) => {
  if (!weather) {
    return null;
  }

  const iconUrl = weather.icon
    ? `https://openweathermap.org/img/wn/${weather.icon}@2x.png`
    : '';

  return (
    <section className="weather-card glass-panel">
      <div className="weather-card__header">
        <div>
          <p className="eyebrow">{formatDate(weather.updatedAt, weather.timezone)}</p>
          <h1>{weather.city}</h1>
          {weather.coordinates && (
            <p className="meta">
              lat {weather.coordinates.lat.toFixed(2)} · lon {weather.coordinates.lon.toFixed(2)}
            </p>
          )}
        </div>
        <button type="button" onClick={onRefresh} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <div className="weather-card__hero">
        <div className="weather-card__temp">
          <span className="temperature">{Math.round(weather.temperature)}°C</span>
          <p className="description">{weather.description}</p>
          <p className="description">Feels like {Math.round(weather.feelsLike)}°C</p>
        </div>
        {iconUrl && <img src={iconUrl} alt={weather.description} className="weather-card__icon" />}
      </div>

      <ul className="weather-card__stats">
        <li>
          <span>Humidity</span>
          <strong>{weather.humidity}%</strong>
        </li>
        <li>
          <span>Pressure</span>
          <strong>{weather.pressure} hPa</strong>
        </li>
        <li>
          <span>Wind</span>
          <strong>{weather.windSpeed} km/h</strong>
        </li>
        <li>
          <span>Min / Max</span>
          <strong>
            {Math.round(weather.minTemp)}° / {Math.round(weather.maxTemp)}°
          </strong>
        </li>
      </ul>

      {isFallback && (
        <p className="warning">
          You&apos;re seeing cached sample data because the live API could not be reached.
        </p>
      )}
    </section>
  );
};

WeatherCard.propTypes = {
  weather: PropTypes.shape({
    city: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    temperature: PropTypes.number.isRequired,
    feelsLike: PropTypes.number.isRequired,
    minTemp: PropTypes.number.isRequired,
    maxTemp: PropTypes.number.isRequired,
    humidity: PropTypes.number.isRequired,
    pressure: PropTypes.number.isRequired,
    windSpeed: PropTypes.number.isRequired,
    icon: PropTypes.string,
    timezone: PropTypes.string,
    updatedAt: PropTypes.oneOfType([PropTypes.string, PropTypes.number, PropTypes.instanceOf(Date)])
      .isRequired,
    coordinates: PropTypes.shape({
      lat: PropTypes.number.isRequired,
      lon: PropTypes.number.isRequired,
    }),
  }),
  onRefresh: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  isFallback: PropTypes.bool,
};

WeatherCard.defaultProps = {
  weather: null,
  loading: false,
  isFallback: false,
};

export default WeatherCard;
