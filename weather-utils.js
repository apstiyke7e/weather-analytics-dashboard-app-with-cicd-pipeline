(function (root, factory) {
  const utils = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = utils;
  root.WeatherUtils = utils;
})(globalThis, function () {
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

  return Object.freeze({
    formatNumber(value, digits = 0) {
      return Number.isFinite(value) ? Number(value).toFixed(digits) : "--";
    },
    getWeather(code) {
      return weatherCodes[code] || ["Unknown conditions", "◌"];
    }
  });
});
