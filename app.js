const forecastEndpoint = "https://api.open-meteo.com/v1/forecast";
const geocodingEndpoint = "https://geocoding-api.open-meteo.com/v1/search";
const archiveEndpoint = "https://archive-api.open-meteo.com/v1/archive";

const weatherCodes = {
  0: ["Clear sky", "☀"], 1: ["Mainly clear", "🌤"], 2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁"], 45: ["Foggy", "🌫"], 48: ["Rime fog", "🌫"],
  51: ["Light drizzle", "🌦"], 53: ["Drizzle", "🌦"], 55: ["Heavy drizzle", "🌧"],
  56: ["Freezing drizzle", "🌧"], 57: ["Freezing drizzle", "🌧"],
  61: ["Light rain", "🌦"], 63: ["Rain", "🌧"], 65: ["Heavy rain", "🌧"],
  66: ["Freezing rain", "🌧"], 67: ["Heavy freezing rain", "🌧"],
  71: ["Light snow", "🌨"], 73: ["Snow", "❄"], 75: ["Heavy snow", "❄"],
  77: ["Snow grains", "❄"], 80: ["Rain showers", "🌦"], 81: ["Rain showers", "🌧"],
  82: ["Heavy showers", "🌧"], 85: ["Snow showers", "🌨"], 86: ["Heavy snow showers", "🌨"],
  95: ["Thunderstorm", "⛈"], 96: ["Thunderstorm & hail", "⛈"], 99: ["Thunderstorm & hail", "⛈"]
};

const defaultCity = { name: "London", country: "United Kingdom", latitude: 51.5072, longitude: -0.1276, timezone: "Europe/London" };
let selectedCity = defaultCity;
let searchTimer;

const byId = (id) => document.getElementById(id);
const formatNumber = (value, digits = 0) => Number.isFinite(value) ? Number(value).toFixed(digits) : "--";
const getWeather = (code) => weatherCodes[code] || ["Unknown conditions", "◌"];

function showStatus(message, isError = false) {
  const status = byId("status-message");
  status.textContent = message;
  status.classList.toggle("error", isError);
  status.hidden = !message;
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Weather service returned ${response.status}`);
  return response.json();
}

function localDate(date, options) {
  return new Intl.DateTimeFormat(undefined, { timeZone: selectedCity.timezone, ...options }).format(date);
}

function clockTime(iso) {
  if (!iso) return "--:--";
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", timeZone: selectedCity.timezone }).format(new Date(iso));
}

function updateCurrent(data) {
  const current = data.current;
  const daily = data.daily;
  const [condition] = getWeather(current.weather_code);
  byId("current-location").textContent = `${selectedCity.name}, ${selectedCity.country}`;
  byId("current-date").textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: selectedCity.timezone
  }).format(new Date());
  byId("current-temperature").textContent = `${Math.round(current.temperature_2m)}°`;
  byId("current-condition").textContent = condition;
  byId("feels-like").textContent = `${Math.round(current.apparent_temperature)}°`;
  byId("humidity").textContent = formatNumber(current.relative_humidity_2m);
  byId("humidity-meter").style.width = `${Math.min(100, Math.max(0, current.relative_humidity_2m || 0))}%`;
  const wind = current.wind_speed_10m || 0;
  byId("wind-speed").textContent = formatNumber(wind, 1);
  byId("wind-direction").textContent = `${Math.round(current.wind_direction_10m || 0)}°`;
  byId("wind-meter").style.width = `${Math.min(100, wind / 80 * 100)}%`;
  byId("precipitation").textContent = formatNumber(daily.precipitation_sum?.[0], 1);
  byId("precip-note").textContent = (daily.precipitation_sum?.[0] || 0) > 0 ? "Rain expected" : "No rain expected";
  byId("precip-meter").style.width = `${Math.min(100, (daily.precipitation_sum?.[0] || 0) / 20 * 100)}%`;
  const uv = daily.uv_index_max?.[0] ?? 0;
  byId("uv-index").textContent = formatNumber(uv, 1);
  const uvLabel = uv < 3 ? "Low" : uv < 6 ? "Moderate" : uv < 8 ? "High" : uv < 11 ? "Very high" : "Extreme";
  byId("uv-label").textContent = uvLabel;
  byId("uv-note").textContent = uv < 3 ? "Low exposure" : "Use sun protection";
  byId("uv-meter").style.width = `${Math.min(100, uv / 11 * 100)}%`;
  byId("sunrise").textContent = clockTime(daily.sunrise?.[0]);
  byId("sunset").textContent = clockTime(daily.sunset?.[0]);
  byId("updated-at").textContent = `Updated ${new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date())}`;
  byId("footer-coordinates").textContent = `${selectedCity.latitude.toFixed(2)}°, ${selectedCity.longitude.toFixed(2)}°`;
}

function renderForecast(data) {
  const container = byId("forecast-list");
  container.replaceChildren();
  data.daily.time.forEach((date, index) => {
    const day = document.createElement("div");
    day.className = `forecast-day${index === 0 ? " today" : ""}`;
    const weekday = index === 0 ? "Today" : new Intl.DateTimeFormat(undefined, { weekday: "short", timeZone: selectedCity.timezone }).format(new Date(`${date}T12:00:00`));
    const [, icon] = getWeather(data.daily.weather_code[index]);
    const rain = Math.round(data.daily.precipitation_probability_max[index] || 0);
    day.innerHTML = `<div class="day-name">${weekday}</div><div class="day-icon" aria-hidden="true">${icon}</div><div class="day-temps"><span class="day-high">${Math.round(data.daily.temperature_2m_max[index])}°</span><span class="day-low">${Math.round(data.daily.temperature_2m_min[index])}°</span></div><div class="rain-chance">${rain ? `☂ ${rain}%` : "&nbsp;"}</div>`;
    container.append(day);
  });
}

function renderHistory(data) {
  const container = byId("history-chart");
  container.replaceChildren();
  const values = data.daily.temperature_2m_mean.filter(Number.isFinite);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = Math.max(1, max - min);
  data.daily.time.forEach((date, index) => {
    const value = data.daily.temperature_2m_mean[index];
    const column = document.createElement("div");
    column.className = "history-column";
    const track = document.createElement("div");
    track.className = "bar-track";
    const bar = document.createElement("div");
    bar.className = "history-bar";
    bar.style.height = `${Math.max(14, 25 + ((value - min) / spread) * 70)}%`;
    const label = document.createElement("span");
    label.textContent = `${Math.round(value)}°`;
    bar.append(label);
    track.append(bar);
    const dateLabel = document.createElement("div");
    dateLabel.className = "history-label";
    dateLabel.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short", timeZone: selectedCity.timezone }).format(new Date(`${date}T12:00:00`));
    column.append(track, dateLabel);
    container.append(column);
  });
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variation = values[values.length - 1] - values[0];
  const trend = Math.abs(variation) < 1 ? "Temperatures have been steady" : variation > 0 ? "Temperatures are trending warmer" : "Temperatures are trending cooler";
  byId("history-summary").textContent = `${trend} · ${formatNumber(average, 1)}° average`;
  const start = new Date(`${data.daily.time[0]}T12:00:00`);
  const end = new Date(`${data.daily.time[data.daily.time.length - 1]}T12:00:00`);
  byId("history-range").textContent = `${new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: selectedCity.timezone }).format(start)} – ${new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: selectedCity.timezone }).format(end)}`;
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

async function loadWeather() {
  const refresh = byId("refresh-button");
  refresh.classList.add("spinning");
  showStatus("");
  try {
    const params = new URLSearchParams({
      latitude: selectedCity.latitude,
      longitude: selectedCity.longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,uv_index_max,sunrise,sunset",
      hourly: "temperature_2m,precipitation_probability",
      forecast_days: "7",
      timezone: selectedCity.timezone,
      wind_speed_unit: "kmh"
    });
    const forecast = await fetchJson(`${forecastEndpoint}?${params}`);
    updateCurrent(forecast);
    renderForecast(forecast);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const start = new Date(yesterday);
    start.setUTCDate(start.getUTCDate() - 6);
    const historyParams = new URLSearchParams({
      latitude: selectedCity.latitude,
      longitude: selectedCity.longitude,
      start_date: isoDate(start),
      end_date: isoDate(yesterday),
      daily: "temperature_2m_mean",
      timezone: selectedCity.timezone
    });
    const history = await fetchJson(`${archiveEndpoint}?${historyParams}`);
    renderHistory(history);
  } catch (error) {
    showStatus(`Unable to load weather data. Check your connection and try again. (${error.message})`, true);
    byId("updated-at").textContent = "Weather data unavailable";
  } finally {
    refresh.classList.remove("spinning");
  }
}

function renderSearchResults(places) {
  const results = byId("search-results");
  results.replaceChildren();
  places.forEach((place) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("role", "option");
    button.textContent = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
    button.addEventListener("click", () => {
      selectedCity = { name: place.name, country: place.country || "", latitude: place.latitude, longitude: place.longitude, timezone: place.timezone || "auto" };
      byId("city-search").value = "";
      results.hidden = true;
      loadWeather();
    });
    results.append(button);
  });
  results.hidden = places.length === 0;
}

byId("city-search").addEventListener("input", (event) => {
  clearTimeout(searchTimer);
  const query = event.target.value.trim();
  if (query.length < 2) {
    byId("search-results").hidden = true;
    return;
  }
  searchTimer = setTimeout(async () => {
    try {
      const params = new URLSearchParams({ name: query, count: "5", language: "en", format: "json" });
      const data = await fetchJson(`${geocodingEndpoint}?${params}`);
      renderSearchResults(data.results || []);
    } catch (error) {
      showStatus(`City search failed. (${error.message})`, true);
    }
  }, 250);
});

byId("city-search").addEventListener("keydown", (event) => {
  if (event.key === "Escape") byId("search-results").hidden = true;
  if (event.key === "Enter") byId("search-results").querySelector("button")?.click();
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".search-wrap")) byId("search-results").hidden = true;
});
byId("refresh-button").addEventListener("click", loadWeather);
byId("location-button").addEventListener("click", () => {
  if (!navigator.geolocation) {
    showStatus("Location is not supported by this browser.", true);
    return;
  }
  navigator.geolocation.getCurrentPosition(async ({ coords }) => {
    try {
      const params = new URLSearchParams({ latitude: coords.latitude, longitude: coords.longitude, current: "temperature_2m", timezone: "auto" });
      const data = await fetchJson(`${forecastEndpoint}?${params}`);
      const nameParams = new URLSearchParams({ latitude: coords.latitude, longitude: coords.longitude, count: "1", language: "en", format: "json" });
      const place = await fetchJson(`${geocodingEndpoint}?${nameParams}`);
      const result = place.results?.[0];
      selectedCity = {
        name: result?.name || "Your location", country: result?.country || "",
        latitude: coords.latitude, longitude: coords.longitude, timezone: data.timezone || "auto"
      };
      loadWeather();
    } catch (error) {
      showStatus(`Could not identify your location. (${error.message})`, true);
    }
  }, () => showStatus("Location access was unavailable. Check your browser permission and try again.", true));
});

loadWeather();
