import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import path from "path";

type HelloRequest = { name?: string };
type HelloReply = { message: string; served_by: string };

const protoPath = path.resolve(process.cwd(), "../proto/greeter.proto");
const packageDefinition = protoLoader.loadSync(protoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const loadedProto = grpc.loadPackageDefinition(packageDefinition) as unknown as {
  greeter: {
    GreeterService: grpc.ServiceClientConstructor;
  };
};

// Handler for SayHello RPC; callback(null, response) on success
function sayHello(
  call: grpc.ServerUnaryCall<HelloRequest, HelloReply>,
  callback: grpc.sendUnaryData<HelloReply>
): void {
  const name = call.request.name?.trim() || "World";

  callback(null, {
    message: `Hello, ${name}!`,
    served_by: "service-b",
  });
}

// Starts gRPC server, registers GreeterService, returns server for shutdown
export function startGrpcServer(port: number): grpc.Server {
  const server = new grpc.Server();
  server.addService(loadedProto.greeter.GreeterService.service, { sayHello });

  const bindAddress = `0.0.0.0:${port}`;
  server.bindAsync(
    bindAddress,
    grpc.ServerCredentials.createInsecure(),
    (error) => {
      if (error) {
        throw error;
      }
      server.start();
      console.log(`[service-b] gRPC server running on ${bindAddress}`);
    }
  );

  return server;
}
