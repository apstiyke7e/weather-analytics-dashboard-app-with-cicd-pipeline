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

The GitHub Actions workflow at `.github/workflows/docker-publish.yml` runs unit, container integration, and Trivy security scans on pull requests and pushes. Successful pushes publish the image to `apstiyke72/weather-analytics-dashboard-app-with-cicd-pipeline`; pushes to `main` also deploy that exact commit image to EC2 over SSH.

In the repository's **Settings → Secrets and variables → Actions**, add:

- `DOCKERHUB_USERNAME`: your Docker Hub username (`apstiyke72`)
- `DOCKERHUB_TOKEN`: a Docker Hub access token with permission to push the image
- `EC2_HOST`: the EC2 instance's public DNS name or IP address
- `EC2_USER`: the SSH user on the instance (for example, `ubuntu` or `ec2-user`)
- `EC2_SSH_KEY`: the private SSH key authorized for that instance
- `EC2_KNOWN_HOSTS`: the instance's verified SSH host-key line(s), obtained and verified out of band

The EC2 instance must have Docker installed, allow the configured SSH user to run Docker, and allow inbound HTTP traffic on port 80. The deploy job runs only for pushes to `main`; pull requests and version tags do not deploy.

After a successful publish, you can also run the image with:

```sh
docker pull apstiyke72/weather-analytics-dashboard-app-with-cicd-pipeline:latest
docker run --rm -p 8080:80 apstiyke72/weather-analytics-dashboard-app-with-cicd-pipeline:latest
```

## Data notes

Current conditions and forecast data come from Open-Meteo's forecast API. Historical daily observations come from its archive API and cover the preceding seven complete days. Weather data is provided under the [Open-Meteo terms](https://open-meteo.com/en/terms).
