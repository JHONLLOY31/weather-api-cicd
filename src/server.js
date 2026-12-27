import { loadConfig } from './config.js';
import { createApp } from './app.js';

const config = loadConfig();
const server = createApp({ weatherApiBaseUrl: config.weatherApiBaseUrl });

server.listen(config.port, () => {
  console.log(`Weather API listening on port ${config.port} (${config.nodeEnv})`);
});
