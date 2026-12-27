import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../../src/app.js';

let server;

async function startTestServer(fetchImpl) {
  server = createApp({ fetchImpl });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  return `http://127.0.0.1:${address.port}`;
}

afterEach(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
    server = undefined;
  }
});

describe('Weather API integration tests', () => {
  it('GET /health returns 200 and service status', async () => {
    const baseUrl = await startTestServer();
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'weather-api');
  });

  it('GET /api/weather returns 200 with formatted weather data', async () => {
    const mockFetch = async () => ({
      ok: true,
      json: async () => ({
        current: {
          temperature_2m: 30,
          wind_speed_10m: 15,
          weather_code: 0,
          time: '2026-12-27T11:00',
        },
      }),
    });

    const baseUrl = await startTestServer(mockFetch);
    const res = await fetch(`${baseUrl}/api/weather?lat=14.5995&lon=120.9842`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.temperature_c, 30);
    assert.equal(body.temperature_f, 86);
    assert.equal(body.condition, 'Clear sky');
    assert.deepEqual(body.coordinates, { lat: 14.5995, lon: 120.9842 });
  });

  it('GET /api/weather returns 400 for invalid coordinates', async () => {
    const baseUrl = await startTestServer();
    const res = await fetch(`${baseUrl}/api/weather?lat=999&lon=120`);
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.match(body.error, /Latitude/);
  });

  it('GET /unknown returns 404', async () => {
    const baseUrl = await startTestServer();
    const res = await fetch(`${baseUrl}/unknown`);
    assert.equal(res.status, 404);
  });
});
