import express from "express";
import { createGreeterClient, sayHello } from "./grpc/client";

const httpPort = Number(process.env.HTTP_PORT || 3001);
const grpcTarget = process.env.GRPC_TARGET || "localhost:50051";

const greeterClient = createGreeterClient(grpcTarget);

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ service: "service-a", status: "ok", grpcTarget });
});

// Forwards to Service B via gRPC
app.get("/greet", async (req, res) => {
  try {
    const rawName = typeof req.query.name === "string" ? req.query.name : "";
    const name = rawName.trim() || "World";
    const grpcResponse = await sayHello(greeterClient, name);
    res.json({
      from: "service-a",
      upstream: grpcResponse.served_by,
      message: grpcResponse.message,
    });
  } catch (error) {
    console.error("[service-a] gRPC request failed:", error);
    res.status(500).json({ error: "Failed to fetch greeting via gRPC" });
  }
});

const server = app.listen(httpPort, () => {
  console.log(`[service-a] HTTP server running on 0.0.0.0:${httpPort}`);
  console.log(`[service-a] Using gRPC target: ${grpcTarget}`);
});

function shutdown(): void {
  console.log("[service-a] shutting down...");
  server.close(() => {
    greeterClient.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
