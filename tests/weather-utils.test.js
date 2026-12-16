const test = require("node:test");
const assert = require("node:assert/strict");
const { formatNumber, getWeather } = require("../weather-utils.js");

test("formats valid values with the requested precision", () => {
  assert.equal(formatNumber(12.345, 1), "12.3");
  assert.equal(formatNumber(8), "8");
});

test("uses a visible placeholder for missing or invalid values", () => {
  assert.equal(formatNumber(undefined), "--");
  assert.equal(formatNumber(Number.NaN), "--");
});

test("maps known weather codes and safely handles unknown codes", () => {
  assert.deepEqual(getWeather(0), ["Clear sky", "☀"]);
  assert.deepEqual(getWeather(999), ["Unknown conditions", "◌"]);
});
