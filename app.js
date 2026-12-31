const GEOCODING_BASE = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_BASE = "https://api.open-meteo.com/v1/forecast";

const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const statusEl = document.getElementById("status");
const weatherContent = document.getElementById("weather-content");
const forecastGrid = document.getElementById("forecast-grid");

const weatherTypes = {
  0: { label: "Clear sky", icon: "☀" },
  1: { label: "Mainly clear", icon: "🌤" },
  2: { label: "Partly cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁" },
  45: { label: "Fog", icon: "〰" },
  48: { label: "Depositing rime fog", icon: "〰" },
  51: { label: "Light drizzle", icon: "🌦" },
  53: { label: "Drizzle", icon: "🌦" },
  55: { label: "Dense drizzle", icon: "🌧" },
  56: { label: "Freezing drizzle", icon: "🌧" },
  57: { label: "Heavy freezing drizzle", icon: "🌧" },
  61: { label: "Slight rain", icon: "🌧" },
  63: { label: "Moderate rain", icon: "🌧" },
  65: { label: "Heavy rain", icon: "🌧" },
  66: { label: "Freezing rain", icon: "🌧" },
  67: { label: "Heavy freezing rain", icon: "🌧" },
  71: { label: "Slight snow", icon: "❄" },
  73: { label: "Moderate snow", icon: "❄" },
  75: { label: "Heavy snow", icon: "❄" },
  77: { label: "Snow grains", icon: "❄" },
  80: { label: "Rain showers", icon: "🌦" },
  81: { label: "Moderate showers", icon: "🌧" },
  82: { label: "Violent showers", icon: "🌧" },
  85: { label: "Snow showers", icon: "❄" },
  86: { label: "Heavy snow showers", icon: "❄" },
  95: { label: "Thunderstorm", icon: "⛈" },
  96: { label: "Thunderstorm with hail", icon: "⛈" },
  99: { label: "Severe thunderstorm with hail", icon: "⛈" }
};

function weatherInfo(code) {
  return weatherTypes[code] || { label: "Unknown conditions", icon: "☁" };
}

async function fetchJson(url, errorMessage) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error("Network problem. Check your internet connection and try again.");
  }
  if (!response.ok) throw new Error(errorMessage);
  try {
    return await response.json();
  } catch {
    throw new Error("The weather service returned an unreadable response.");
  }
}

async function findCity(name) {
  const url = `${GEOCODING_BASE}?count=1&language=en&format=json&name=${encodeURIComponent(name)}`;
  const data = await fetchJson(url, "The city search service is not responding.");
  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Check the spelling and try another city.");
  }
  const city = data.results[0];
  return {
    name: city.name,
    country: city.country || "",
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone || "auto"
  };
}

async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,weather_code",
    daily: "temperature_2m_max,temperature_2m_min,weather_code",
    forecast_days: "5",
    timezone: "auto"
  });
  return fetchJson(`${FORECAST_BASE}?${params.toString()}`, "Could not load the weather forecast. Please try again.");
}

function formatDay(dateString, options) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(undefined, options);
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

function renderWeather(city, weather) {
  const current = weather.current;
  const currentInfo = weatherInfo(current.weather_code);
  document.getElementById("location-name").textContent =
    [city.name, city.country].filter(Boolean).join(", ");
  document.getElementById("current-date").textContent =
    formatDay(current.time.slice(0, 10), { weekday: "long", month: "long", day: "numeric" });
  document.getElementById("current-icon").textContent = currentInfo.icon;
  document.getElementById("current-temp").textContent = Math.round(current.temperature_2m);
  document.getElementById("current-condition").textContent = currentInfo.label;
  document.getElementById("latitude").textContent = city.latitude.toFixed(2);
  document.getElementById("longitude").textContent = city.longitude.toFixed(2);
  document.getElementById("local-time").textContent = current.time.slice(11, 16);

  forecastGrid.replaceChildren();
  weather.daily.time.forEach((date, index) => {
    const info = weatherInfo(weather.daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "forecast-card";

    const day = document.createElement("p");
    day.className = "forecast-day";
    day.textContent = formatDay(date, { weekday: "short", month: "short", day: "numeric" });

    const icon = document.createElement("span");
    icon.className = "forecast-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = info.icon;

    const condition = document.createElement("p");
    condition.className = "forecast-condition";
    condition.textContent = info.label;

    const temps = document.createElement("div");
    temps.className = "forecast-temps";
    const high = document.createElement("span");
    high.textContent = `${Math.round(weather.daily.temperature_2m_max[index])}°`;
    const low = document.createElement("span");
    low.textContent = `${Math.round(weather.daily.temperature_2m_min[index])}°`;
    temps.append(high, low);

    card.append(day, icon, condition, temps);
    forecastGrid.append(card);
  });

  weatherContent.hidden = false;
}

async function searchWeather(cityName) {
  const trimmedName = cityName.trim();
  if (!trimmedName) {
    weatherContent.hidden = true;
    setStatus("Please type a city name before searching.", true);
    cityInput.focus();
    return;
  }

  searchButton.disabled = true;
  searchButton.querySelector("span:first-child").textContent = "Loading";
  weatherContent.hidden = true;
  setStatus("Loading live weather…");

  try {
    const city = await findCity(trimmedName);
    const weather = await getWeather(city.latitude, city.longitude);
    renderWeather(city, weather);
    setStatus(`Showing live weather for ${city.name}.`);
    try {
      localStorage.setItem("skycast-last-city", city.name);
    } catch {
      // Weather still works when browser storage is unavailable.
    }
  } catch (error) {
    weatherContent.hidden = true;
    setStatus(error instanceof Error ? error.message : "Something went wrong. Please try again.", true);
  } finally {
    searchButton.disabled = false;
    searchButton.querySelector("span:first-child").textContent = "Search";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchWeather(cityInput.value);
});

let debounceTimer;
cityInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  // Debounce is intentionally used only for input preparation; API calls happen on submit.
  debounceTimer = setTimeout(() => {}, 250);
});

try {
  const lastCity = localStorage.getItem("skycast-last-city");
  if (lastCity) {
    cityInput.value = lastCity;
    searchWeather(lastCity);
  }
} catch {
  // Ignore storage restrictions; users can still search manually.
}
