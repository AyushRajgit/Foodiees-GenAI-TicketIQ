# Docker and Render deployment

This repo builds the React frontend and Spring Boot API into one image. Spring serves the built frontend, and the frontend calls `/api` on the same host. During local Vite development, `/api` is proxied to `localhost:8080`.

## Deploy with Render Blueprint

1. Push this repository to a Git provider connected to Render.
2. In Render, create or sync a Blueprint for this repository. Render reads the root `render.yaml` and builds the root `Dockerfile`; the Blueprint references the existing `url-shortener-service-db` PostgreSQL service.
3. Enter `NVIDIA_API_KEY`, `NVIDIA_BASE_URL`, and `NVIDIA_MODEL_ID` when prompted. Deploy the web service in the same region as the existing Postgres service. The current `render.yaml` region is Singapore; change it if the database is in another region.

Foodiees connects to the default logical database from the existing service's connection string. Its Hibernate configuration creates/updates the Foodiees tables in that same database, so both apps share one database and database user. The Blueprint does not create another Postgres instance. Make sure the two apps don't use conflicting table names.

The web service uses Render's free plan and can spin down when idle. The database's availability and retention follow the existing `url-shortener-service-db` plan.

## Build and run the image locally

From the repository root:

```sh
docker build -t foodiees .
docker run --rm -p 8080:8080 \
  --env-file foodiees/.env \
  -e SPRING_DATASOURCE_URL=jdbc:postgresql://host.docker.internal:5432/postgres \
  foodiees
```

This assumes PostgreSQL is running on the host and `foodiees/.env` contains the NVIDIA model settings and database credentials. Open `http://localhost:8080` after the container starts.

Render supplies `PORT` to the web service; the Spring configuration binds to that port and defaults to `8080` locally.
