import PropTypes from 'prop-types';

const formatDay = (dateString) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-CA', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

const ForecastList = ({ items }) => (
  <section className="forecast glass-panel">
    <header>
      <div>
        <p className="eyebrow">Coming up</p>
        <h2>5 Day Forecast</h2>
      </div>
    </header>
    <div className="forecast__list">
      {items.map((item) => (
        <article key={item.date} className="forecast__item">
          <p className="forecast__day">{formatDay(item.date)}</p>
          <img
            src={`https://openweathermap.org/img/wn/${item.icon}@2x.png`}
            alt={item.description}
            width="64"
            height="64"
            loading="lazy"
          />
          <p className="forecast__description">{item.description}</p>
          <p className="forecast__temp">
            {Math.round(item.maxTemp)}° / {Math.round(item.minTemp)}°
          </p>
        </article>
      ))}
    </div>
  </section>
);

ForecastList.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      description: PropTypes.string.isRequired,
      icon: PropTypes.string.isRequired,
      maxTemp: PropTypes.number.isRequired,
      minTemp: PropTypes.number.isRequired,
    }),
  ).isRequired,
};

export default ForecastList;
