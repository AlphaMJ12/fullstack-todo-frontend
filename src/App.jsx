import { useState, useEffect } from "react";
import SearchBar from "./SearchBar";
import WeatherCard from "./WeatherCard";

function App() {
  const [city, setCity] = useState("London"); // Default city
  const [weather, setWeather] = useState(null); // Weather data
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // PASTE YOUR API KEY HERE
  const apiKey = "b93252cd976f18d9c23245b50fed69c4";

  useEffect(() => {
    async function fetchWeather() {
      if (!city) return;

      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`,
        );
        const data = await response.json();

        if (data.cod !== 200) {
          throw new Error(data.message);
        }

        setWeather(data);
      } catch (err) {
        setError(err.message);
        setWeather(null);
      } finally {
        setLoading(false);
      }
    }

    fetchWeather();
  }, [city]); // Fetch whenever the 'city' state changes

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        marginTop: "50px",
        fontFamily: "Arial",
      }}
    >
      <h1>React Weather App</h1>

      <SearchBar onSearch={(newCity) => setCity(newCity)} />

      {loading && <p>Loading weather...</p>}
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      {!loading && !error && <WeatherCard weather={weather} />}
    </div>
  );
}

export default App;
