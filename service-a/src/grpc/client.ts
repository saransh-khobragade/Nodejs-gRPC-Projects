import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import path from "path";

type HelloRequest = { name: string };
type HelloReply = { message: string; served_by: string };

type GreeterClient = grpc.Client & {
  sayHello(
    request: HelloRequest,
    callback: (error: grpc.ServiceError | null, response: HelloReply) => void
  ): void;
};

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

// Creates gRPC client connected to target (e.g. localhost:50051 or service-b:50051)
export function createGreeterClient(target: string): GreeterClient {
  const ClientCtor = loadedProto.greeter.GreeterService;
  return new ClientCtor(
    target,
    grpc.credentials.createInsecure()
  ) as unknown as GreeterClient;
}

// Calls SayHello RPC, returns Promise for async/await
export function sayHello(client: GreeterClient, name: string): Promise<HelloReply> {
  return new Promise((resolve, reject) => {
    client.sayHello({ name }, (error, response) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(response);
    });
  });
}
