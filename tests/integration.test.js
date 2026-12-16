const test = require("node:test");
const assert = require("node:assert/strict");

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:8080";

test("serves the dashboard and references its client assets", async () => {
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  const html = await response.text();
  assert.match(html, /Weather overview/);
  assert.match(html, /weather-utils\.js/);
  assert.match(html, /app\.js/);

  for (const asset of ["app.js", "weather-utils.js", "styles.css"]) {
    const assetResponse = await fetch(`${baseUrl}/${asset}`);
    assert.equal(assetResponse.status, 200, `${asset} should be available`);
    assert.ok((await assetResponse.text()).length > 0, `${asset} should not be empty`);
  }
});

test("serves security headers and prevents framing", async () => {
  const response = await fetch(baseUrl);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
});
