import PropTypes from 'prop-types';

const SearchBar = ({ value, onChange, onSubmit, loading }) => (
  <form className="search-bar" onSubmit={onSubmit}>
    <input
      type="text"
      placeholder="Search by city, e.g., Toronto"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
    <button type="submit" disabled={loading}>
      {loading ? 'Searching…' : 'Search'}
    </button>
  </form>
);

SearchBar.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

SearchBar.defaultProps = {
  loading: false,
};

export default SearchBar;
