# Weather Analytics Dashboard

A responsive weather dashboard for current conditions, a 7-day forecast, and recent historical observations. It uses the free [Open-Meteo](https://open-meteo.com/) forecast, geocoding, and archive APIs; no API key is required.

## Run locally

Open `index.html` in a browser, or serve the project with Docker:

```sh
docker build -t weather-analytics-dashboard .
docker run --rm -p 8080:80 weather-analytics-dashboard
```

Then visit [http://localhost:8080](http://localhost:8080). The app requests location access only when you choose **Use my location**. Otherwise it starts with London, and the search box can find cities worldwide.

## Docker Hub publishing

The GitHub Actions workflow at `.github/workflows/docker-publish.yml` builds the image on pull requests and publishes it to `apstiyke72/weather-analytics-dashboard-app-with-cicd-pipeline` on pushes to `main` and version tags.

In the repository's **Settings → Secrets and variables → Actions**, add:

- `DOCKERHUB_USERNAME`: your Docker Hub username (`apstiyke72`)
- `DOCKERHUB_TOKEN`: a Docker Hub access token with permission to push the image

After a successful publish, run the image with:

```sh
docker pull apstiyke72/weather-analytics-dashboard-app-with-cicd-pipeline:latest
docker run --rm -p 8080:80 apstiyke72/weather-analytics-dashboard-app-with-cicd-pipeline:latest
```

## Data notes

Current conditions and forecast data come from Open-Meteo's forecast API. Historical daily observations come from its archive API and cover the preceding seven complete days. Weather data is provided under the [Open-Meteo terms](https://open-meteo.com/en/terms).
