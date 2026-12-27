const WMO_WEATHER_CODES = new Map([
  [0, 'Clear sky'],
  [1, 'Mainly clear'],
  [2, 'Partly cloudy'],
  [3, 'Overcast'],
  [45, 'Fog'],
  [48, 'Depositing rime fog'],
  [51, 'Light drizzle'],
  [53, 'Moderate drizzle'],
  [55, 'Dense drizzle'],
  [61, 'Slight rain'],
  [63, 'Moderate rain'],
  [65, 'Heavy rain'],
  [71, 'Slight snow fall'],
  [73, 'Moderate snow fall'],
  [75, 'Heavy snow fall'],
  [80, 'Slight rain showers'],
  [81, 'Moderate rain showers'],
  [82, 'Violent rain showers'],
  [95, 'Thunderstorm'],
]);

/**
 * Converts temperature from Celsius to Fahrenheit, rounded to 1 decimal place.
 */
export function celsiusToFahrenheit(celsius) {
  if (typeof celsius !== 'number' || Number.isNaN(celsius)) {
    throw new TypeError('Temperature must be a valid number');
  }
  return Math.round(((celsius * 9) / 5 + 32) * 10) / 10;
}

/**
 * Maps a WMO weather code to a human-readable condition string.
 */
export function describeWeatherCode(code) {
  return WMO_WEATHER_CODES.get(code) ?? 'Unknown';
}

/**
 * Validates latitude and longitude values.
 * Returns parsed numeric coordinates or throws an Error with statusCode 400.
 */
export function validateCoordinates(latInput, lonInput) {
  const lat = Number(latInput);
  const lon = Number(lonInput);

  if (
    latInput === undefined ||
    lonInput === undefined ||
    latInput === '' ||
    lonInput === '' ||
    Number.isNaN(lat) ||
    Number.isNaN(lon)
  ) {
    const error = new Error('Both lat and lon query parameters must be valid numbers.');
    error.statusCode = 400;
    throw error;
  }

  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    const error = new Error('Latitude must be between -90 and 90, and longitude between -180 and 180.');
    error.statusCode = 400;
    throw error;
  }

  return { lat, lon };
}

/**
 * Fetches and normalizes current weather data from Open-Meteo.
 */
export async function getCurrentWeather({
  lat,
  lon,
  baseUrl = 'https://api.open-meteo.com/v1',
  fetchImpl = fetch,
}) {
  const coords = validateCoordinates(lat, lon);
  const url = `${baseUrl}/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,wind_speed_10m,weather_code`;

  const response = await fetchImpl(url);
  if (!response.ok) {
    const error = new Error(`Upstream weather service returned status ${response.status}`);
    error.statusCode = 502;
    throw error;
  }

  const payload = await response.json();
  const current = payload?.current;
  if (!current || typeof current.temperature_2m !== 'number') {
    const error = new Error('Upstream weather response is missing current weather data.');
    error.statusCode = 502;
    throw error;
  }

  return {
    coordinates: coords,
    temperature_c: current.temperature_2m,
    temperature_f: celsiusToFahrenheit(current.temperature_2m),
    wind_speed_kmh: current.wind_speed_10m ?? null,
    weather_code: current.weather_code ?? null,
    condition: describeWeatherCode(current.weather_code),
    observed_at: current.time ?? new Date().toISOString(),
  };
}
