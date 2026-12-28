import { loadConfig } from '../src/config.js';
import { createRequestHandler } from '../src/app.js';

const config = loadConfig();
const handler = createRequestHandler({
  weatherApiBaseUrl: config.weatherApiBaseUrl,
});

export default handler;
