# Nodejs-gRPC (Docker Compose)

Two Express services written in TypeScript communicate over gRPC:

- `service-b`: gRPC server (`SayHello`) + HTTP health endpoint
- `service-a`: HTTP API that calls `service-b` via gRPC

## Prerequisites


- Docker Desktop (or Docker daemon)
- Docker Compose

## Run

```bash
docker compose up --build
```

## Test

```bash
curl "http://localhost:3001/greet?name=Shubham"
curl "http://localhost:3001/health"
curl "http://localhost:3002/health"
```

Expected greet response shape:

```json
{
  "from": "service-a",
  "upstream": "service-b",
  "message": "Hello, Shubham!"
}
```

## Ports

- `3001`: `service-a` HTTP
- `3002`: `service-b` HTTP
- `50051`: `service-b` gRPC
