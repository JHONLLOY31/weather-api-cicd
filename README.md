# Weather API — Automating the API Lifecycle (CI/CD)

A lightweight Node.js REST API that fetches and normalizes current weather data from [Open-Meteo](https://open-meteo.com/), complete with automated unit/integration tests, containerization, and a GitHub Actions CI/CD pipeline.

## Chosen Tools & Architecture

- **Runtime:** Node.js 24 (zero external dependencies, built-in `node:http` and `node:test`)
- **CI/CD Platform:** GitHub Actions (`.github/workflows/ci-cd.yml`)
- **Artifact / Container Registry:** Docker + GitHub Container Registry (`ghcr.io`)
- **Deployment Target:** Vercel (serverless Node.js via `vercel.json` and `api/index.js`, triggered via Vercel Deploy Hook)

## API Endpoints

- `GET /health` — Health check endpoint returning `{ status: "ok", service: "weather-api", ... }`
- `GET /api/weather?lat=14.5995&lon=120.9842` — Returns current temperature (°C and °F), wind speed, and weather condition. Defaults to Manila (`14.5995, 120.9842`) if `lat`/`lon` are omitted.

## Local Development

```bash
# Run the API locally
npm start

# Build the deployable dist/ bundle
npm run build

# Run unit and integration tests
npm test
```

Environment variables (see `.env.example`):
- `PORT` (default: `3000`)
- `NODE_ENV` (default: `development`)
- `WEATHER_API_BASE_URL` (default: `https://api.open-meteo.com/v1`)

## Step-by-Step CI/CD Pipeline Walkthrough

The pipeline in `.github/workflows/ci-cd.yml` runs automatically on pushes to `main` or `feature/*`:

1. **Trigger:** Pushing code to `main` or `feature/*` (or triggering manually) starts the `ci` job.
2. **Build:** Checks out the code, sets up Node.js 24, and runs `npm run build` to produce `dist/`.
3. **Test (Fail-Fast Gate):** Runs `npm test` (all unit and integration tests). If any test fails, the pipeline stops immediately and deployment is blocked.
4. **Artifact:** Builds a Docker image (`weather-api:<sha>`) and uploads `dist/` as a workflow artifact.
5. **Deploy (CD — `main` branch only):** Once `ci` passes on `main`, the `cd` job logs into `ghcr.io`, pushes the tagged Docker image, and triggers the Vercel deployment hook (`VERCEL_DEPLOY_HOOK_URL`).
6. **Health Check Verification:** Polls `APP_HEALTH_URL` (`/health`) to confirm the live API is reachable and returning `200 OK`.

## How to Manually Trigger the Pipeline

1. Open your repository on **GitHub**.
2. Go to the **Actions** tab.
3. Select **Weather API CI/CD** from the left sidebar.
4. Click **Run workflow**, choose the `main` branch, and click **Run workflow**.

### Required GitHub Repository Settings (for CD)
- **Secret:** `VERCEL_DEPLOY_HOOK_URL` — Deploy hook URL from Vercel (**Project Settings → Git → Deploy Hooks**).
- **Variable:** `APP_HEALTH_URL` — Public `/health` URL of your deployed Vercel service (e.g., `https://your-app.vercel.app/health`).
