import express from "express";
import { startGrpcServer } from "./grpc/server";

const httpPort = Number(process.env.HTTP_PORT || 3002);
const grpcPort = Number(process.env.GRPC_PORT || 50051);

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ service: "service-b", status: "ok" });
});

const httpServer = app.listen(httpPort, () => {
  console.log(`[service-b] HTTP server running on 0.0.0.0:${httpPort}`);
});

const grpcServer = startGrpcServer(grpcPort);

function shutdown(): void {
  console.log("[service-b] shutting down...");
  httpServer.close(() => {
    grpcServer.tryShutdown(() => {
      process.exit(0);
    });
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
