import { FastifyInstance } from "fastify";
import { hashPassword, generateToken, verifyPassword } from "../lib/auth.js";
import { prisma } from "../lib/prisma.js";
import {
  RegisterBody,
  LoginBody,
  UserResponse,
  AuthResponse,
  ErrorResponse,
} from "../types/index.js";

export async function authRoutes(server: FastifyInstance) {
  server.post("/auth/register", async (request, reply) => {
    const body = request.body as RegisterBody;
    const { email, password, name } = body;

    if (!email || !password || !name) {
      const errorResponse: ErrorResponse = {
        error: "Campos obrigatórios estão faltando.",
        message: "Email, senha e nome são obrigatórios.",
      };
      return reply.status(400).send(errorResponse);
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      const errorResponse: ErrorResponse = {
        error: "Email já cadastrado.",
        message: "Este email já está cadastrado no sistema.",
      };
      return reply.status(409).send(errorResponse);
    }
    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
    });

    const token = generateToken(user.id);

    const userResponse: UserResponse = {
      id: user.id,
      email: user.email,
      name: user.name,
    };

    const authResponse: AuthResponse = {
      message: "Usuário criado com sucesso.",
      user: userResponse,
      token: token,
    };

    return reply.status(201).send(authResponse);
  });

  server.post("/auth/login", async (request, reply) => {
    const body = request.body as LoginBody;
    const { email, password } = body;

    if (!email || !password) {
      const errorResponse: ErrorResponse = {
        error: "Campos obrigatórios estão faltando.",
        message: "Email e senha são obrigatórios.",
      };
      return reply.status(400).send(errorResponse);
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      const errorResponse: ErrorResponse = {
        error: "Credenciais inválidas.",
        message: "Email ou senha estão incorretos.",
      };
      return reply.status(401).send(errorResponse);
    }

    const validPassword = await verifyPassword(password, user.password);

    if (!validPassword) {
      const errorResponse: ErrorResponse = {
        error: "Credenciais inválidas.",
        message: "Email ou senha estão incorretos.",
      };
      return reply.status(401).send(errorResponse);
    }

    const token = generateToken(user.id);

    const userResponse: UserResponse = {
      id: user.id,
      email: user.email,
      name: user.name,
    };

    const authResponse: AuthResponse = {
      message: "Usuário logado com sucesso.",
      user: userResponse,
      token: token,
    };

    return reply.send(authResponse);
  });
}
