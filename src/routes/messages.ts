import { FastifyInstance } from "fastify";
import { authenticate } from "../hooks/authenticate.js";
import { prisma } from "../lib/prisma.js";
import { ErrorResponse, MessageBody, MessageResponse } from "../types";

export async function messageRoutes(server: FastifyInstance) {
  server.get(
    "/switches/:switchId/messages",
    { preHandler: authenticate },
    async (request, reply) => {
      const { switchId } = request.params as { switchId: string };
      const userId = request.userId!;

      const sw = await prisma.switch.findUnique({
        where: { id: switchId },
      });

      if (!sw || sw.userId !== userId) {
        const errorResponse: ErrorResponse = {
          error: "Switch não encontrado.",
          message: "Não existe um switch com este id.",
        };
        return reply.status(404).send(errorResponse);
      }

      const messages = await prisma.message.findMany({
        where: { switchId },
      });

      const response: MessageResponse[] = messages.map((message) => ({
        id: message.id,
        title: message.title,
        content: message.content,
        createdAt: message.createdAt,
        switchId: message.switchId,
      }));
      return reply.send(response);
    }
  );

  server.post(
    "/switches/:switchId/messages",
    { preHandler: authenticate },
    async (request, reply) => {
      const body = request.body as MessageBody;
      const { title, content } = body;
      const { switchId } = request.params as { switchId: string };
      const userId = request.userId!;

      const sw = await prisma.switch.findUnique({
        where: { id: switchId },
      });

      if (!title || !content) {
        const errorResponse: ErrorResponse = {
          error: "Campos obrigatórios estão faltando ou são inválidos",
          message: "Title e Content são obrigatórios.",
        };
        return reply.status(400).send(errorResponse);
      }

      if (!sw || sw.userId !== userId) {
        const errorResponse: ErrorResponse = {
          error: "Switch não encontrado.",
          message: "Não existe um switch com este id.",
        };
        return reply.status(404).send(errorResponse);
      }

      try {
        const createdMessage = await prisma.message.create({
          data: {
            title,
            content,
            switchId,
          },
        });

        const messageResponse: MessageResponse = {
          id: createdMessage.id,
          title: createdMessage.title,
          content: createdMessage.content,
          createdAt: createdMessage.createdAt,
          switchId: createdMessage.switchId,
        };
        return reply.status(201).send(messageResponse);
      } catch (error) {
        const errorResponse: ErrorResponse = {
          error: "Erro interno.",
          message: "Ocorreu um erro ao criar o message.",
        };
        return reply.status(500).send(errorResponse);
      }
    }
  );
  server.get(
    "/switches/:switchId/messages/:id",
    { preHandler: authenticate },
    async (request, reply) => {
      const { switchId, id } = request.params as {
        switchId: string;
        id: string;
      };

      const userId = request.userId!;

      const sw = await prisma.switch.findUnique({
        where: { id: switchId },
      });

      if (!sw || sw.userId !== userId) {
        const errorResponse: ErrorResponse = {
          error: "Switch não encontrado.",
          message: "Não existe um switch com este id.",
        };
        return reply.status(404).send(errorResponse);
      }

      const message = await prisma.message.findUnique({
        where: { id },
      });

      if (!message || message.switchId !== switchId) {
        const errorResponse: ErrorResponse = {
          error: "Mensagem não encontrado.",
          message: "Não existe uma mensagem com este id.",
        };
        return reply.status(404).send(errorResponse);
      }

      const messageResponse: MessageResponse = {
        id: message.id,
        title: message.title,
        content: message.content,
        createdAt: message.createdAt,
        switchId: message.switchId,
      };
      return reply.send(messageResponse);
    }
  );

  server.delete(
    "/switches/:switchId/messages/:id",
    { preHandler: authenticate },
    async (request, reply) => {
      const { switchId, id } = request.params as {
        switchId: string;
        id: string;
      };

      const userId = request.userId!;

      const sw = await prisma.switch.findUnique({
        where: { id: switchId },
      });

      if (!sw || sw.userId !== userId) {
        const errorResponse: ErrorResponse = {
          error: "Switch não encontrado.",
          message: "Não existe um switch com este id.",
        };
        return reply.status(404).send(errorResponse);
      }

      const message = await prisma.message.findUnique({
        where: { id },
      });

      if (!message || message.switchId !== switchId) {
        const errorResponse: ErrorResponse = {
          error: "Mensagem não encontrado.",
          message: "Não existe uma mensagem com este id.",
        };
        return reply.status(404).send(errorResponse);
      }
      await prisma.message.delete({
        where: { id },
      });

      return reply.status(204).send();
    }
  );

  server.patch(
    "/switches/:switchId/messages/:id",
    { preHandler: authenticate },
    async (request, reply) => {
      const { switchId, id } = request.params as {
        switchId: string;
        id: string;
      };

      const userId = request.userId!;
      const body = request.body as Partial<MessageBody>;

      const sw = await prisma.switch.findUnique({
        where: { id: switchId },
      });

      if (!sw || sw.userId !== userId) {
        const errorResponse: ErrorResponse = {
          error: "Registro não encontrado.",
          message: "Não existe um switch com este id.",
        };
        return reply.status(404).send(errorResponse);
      }

      const message = await prisma.message.findUnique({
        where: { id },
      });

      if (!message || message.switchId !== switchId) {
        const errorResponse: ErrorResponse = {
          error: "Mensagem não encontrado.",
          message: "Não existe uma mensagem com este id.",
        };
        return reply.status(404).send(errorResponse);
      }

      const updatedMessage = await prisma.message.update({
        where: { id },
        data: {
          ...(body.title && { title: body.title }),
          ...(body.content && { content: body.content }),
        },
      });

      const response: MessageResponse = {
        id: updatedMessage.id,
        title: updatedMessage.title,
        content: updatedMessage.content,
        createdAt: updatedMessage.createdAt,
        switchId: updatedMessage.switchId,
      };

      return reply.send(response);
    }
  );
}
