# Docker and Render deployment

This repo builds the React frontend and Spring Boot API into one image. Spring serves the built frontend, and the frontend calls `/api` on the same host. During local Vite development, `/api` is proxied to `localhost:8080`.

## Deploy with Render Blueprint

1. Push this repository to a Git provider connected to Render.
2. In Render, create a new Blueprint and select this repository. Render reads the root `render.yaml` and builds the root `Dockerfile`.
3. Enter `NVIDIA_API_KEY`, `NVIDIA_BASE_URL`, and `NVIDIA_MODEL_ID` when prompted.
4. Deploy. The Blueprint creates one Docker web service and one PostgreSQL database in Singapore. The database connection is injected from its private connection string; the container converts it to the JDBC URL expected by Spring.

The Blueprint uses Render's free plans for a demo. Free web services can spin down when idle, and free PostgreSQL databases expire after 30 days. For persistent data, change the `plan` values in `render.yaml` to paid plans before deploying.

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
