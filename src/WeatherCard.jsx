function WeatherCard({ weather }) {
  if (!weather) return null; // Do nothing if there's no data yet

  return (
    <div
      style={{
        border: "1px solid #ccc",
        padding: "20px",
        borderRadius: "10px",
      }}
    >
      <h2>{weather.name}</h2>
      <img
        src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
        alt="weather icon"
      />
      <h1>{Math.round(weather.main.temp)}°C</h1>
      <p style={{ textTransform: "capitalize" }}>
        {weather.weather[0].description}
      </p>
    </div>
  );
}

export default WeatherCard;
