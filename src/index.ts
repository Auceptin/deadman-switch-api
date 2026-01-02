import "dotenv/config";
import Fastify from "fastify";
import { healthRoutes } from "./routes/health";
import { authRoutes } from "./routes/auth";
import { switchRoutes } from "./routes/switches";
import { messageRoutes } from "./routes/messages";

const server = Fastify();

server.register(healthRoutes);
server.register(authRoutes);
server.register(switchRoutes);
server.register(messageRoutes);

server.get("/", async (request, reply) => {
  return { message: "API!" };
});

server.listen({ port: 3000 }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Servidor rodando em ${address}`);
});
