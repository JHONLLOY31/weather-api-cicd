import { loadConfig } from '../src/config.js';
import { createRequestHandler } from '../src/app.js';

const config = loadConfig();
const requestHandler = createRequestHandler({
  weatherApiBaseUrl: config.weatherApiBaseUrl,
});

export default async function handler(req, res) {
  try {
    return await requestHandler(req, res);
  } catch (error) {
    console.error('Unhandled Vercel function error:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Internal Server Error' }));
  }
}
