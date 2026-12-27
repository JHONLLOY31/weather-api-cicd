/**
 * Application configuration loaded from environment variables.
 */
export function loadConfig(env = process.env) {
  const parsedPort = Number.parseInt(env.PORT ?? '3000', 10);

  return {
    port: Number.isNaN(parsedPort) ? 3000 : parsedPort,
    nodeEnv: env.NODE_ENV ?? 'development',
    weatherApiBaseUrl: env.WEATHER_API_BASE_URL ?? 'https://api.open-meteo.com/v1',
  };
}
