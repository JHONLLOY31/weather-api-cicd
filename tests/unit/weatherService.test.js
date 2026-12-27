import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  celsiusToFahrenheit,
  describeWeatherCode,
  validateCoordinates,
  getCurrentWeather,
} from '../../src/services/weatherService.js';

describe('weatherService unit tests', () => {
  it('converts Celsius to Fahrenheit accurately', () => {
    assert.equal(celsiusToFahrenheit(0), 32);
    assert.equal(celsiusToFahrenheit(100), 212);
    assert.equal(celsiusToFahrenheit(30.5), 86.9);
  });

  it('throws TypeError for non-numeric temperature', () => {
    assert.throws(() => celsiusToFahrenheit('hot'), TypeError);
    assert.throws(() => celsiusToFahrenheit(Number.NaN), TypeError);
  });

  it('maps known WMO weather codes and falls back to Unknown', () => {
    assert.equal(describeWeatherCode(0), 'Clear sky');
    assert.equal(describeWeatherCode(63), 'Moderate rain');
    assert.equal(describeWeatherCode(999), 'Unknown');
  });

  it('validates latitude and longitude ranges', () => {
    assert.deepEqual(validateCoordinates('14.5995', '120.9842'), {
      lat: 14.5995,
      lon: 120.9842,
    });
    assert.throws(() => validateCoordinates('95', '120'), { statusCode: 400 });
    assert.throws(() => validateCoordinates('14', '200'), { statusCode: 400 });
    assert.throws(() => validateCoordinates('abc', '120'), { statusCode: 400 });
    assert.throws(() => validateCoordinates('', '120'), { statusCode: 400 });
  });

  it('normalizes upstream Open-Meteo payload', async () => {
    const mockFetch = async () => ({
      ok: true,
      json: async () => ({
        current: {
          temperature_2m: 28.5,
          wind_speed_10m: 12.4,
          weather_code: 2,
          time: '2026-12-27T10:00',
        },
      }),
    });

    const result = await getCurrentWeather({
      lat: 14.5995,
      lon: 120.9842,
      fetchImpl: mockFetch,
    });

    assert.equal(result.temperature_c, 28.5);
    assert.equal(result.temperature_f, 83.3);
    assert.equal(result.wind_speed_kmh, 12.4);
    assert.equal(result.condition, 'Partly cloudy');
  });
});
