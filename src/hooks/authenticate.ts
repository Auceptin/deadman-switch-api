import { FastifyRequest, FastifyReply } from "fastify";
import { verifyToken } from "../lib/auth";
import { ErrorResponse } from "../types";

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    const errorResponse: ErrorResponse = {
      error: "Token não fornecido",
      message:
        "O token de autenticação é obrigatório para acessar este recurso.",
    };
    return reply.status(401).send(errorResponse);
  }

  if (!authHeader.startsWith("Bearer ")) {
    const errorResponse: ErrorResponse = {
      error: "Formato de token inválido",
      message: "O token de autenticação deve estar no formato Bearer <token>.",
    };
    return reply.status(401).send(errorResponse);
  }

  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);

  if (!payload) {
    const errorResponse: ErrorResponse = {
      error: "Token inválido",
      message: "O token de autenticação fornecido é inválido ou expirou.",
    };
    return reply.status(401).send(errorResponse);
  }
  request.userId = payload.userId;
}
