import http from 'node:http';
import { getCurrentWeather } from './services/weatherService.js';

function sendJson(res, statusCode, body) {
  const json = JSON.stringify(body);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(json);
}

/**
 * Creates the HTTP request handler for the Weather API.
 */
export function createRequestHandler({
  weatherApiBaseUrl = 'https://api.open-meteo.com/v1',
  fetchImpl = fetch,
} = {}) {
  return async (req, res) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
    const pathname = url.searchParams.get('__path') ?? url.pathname;

    if (req.method === 'GET' && pathname === '/') {
      return sendJson(res, 200, {
        service: 'weather-api',
        status: 'ok',
        endpoints: ['/health', '/api/weather?lat=14.5995&lon=120.9842'],
      });
    }

    if (req.method === 'GET' && pathname === '/health') {
      return sendJson(res, 200, {
        status: 'ok',
        service: 'weather-api',
        version: '1.0.1',
        uptime_seconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
      });
    }

    if (req.method === 'GET' && pathname === '/api/weather') {
      const lat = url.searchParams.get('lat') ?? '14.5995';
      const lon = url.searchParams.get('lon') ?? '120.9842';

      try {
        const weather = await getCurrentWeather({
          lat,
          lon,
          baseUrl: weatherApiBaseUrl,
          fetchImpl,
        });
        return sendJson(res, 200, weather);
      } catch (error) {
        const statusCode = error.statusCode ?? 500;
        return sendJson(res, statusCode, { error: error.message });
      }
    }

    return sendJson(res, 404, { error: 'Route not found' });
  };
}

/**
 * Creates the HTTP server for the Weather API.
 */
export function createApp(options = {}) {
  return http.createServer(createRequestHandler(options));
}

export default createRequestHandler();
