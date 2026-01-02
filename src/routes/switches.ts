import { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../hooks/authenticate.js";
import { SwitchBody, ErrorResponse, SwitchResponse } from "../types/index.js";

export async function switchRoutes(server: FastifyInstance) {
  server.post(
    "/switches",
    { preHandler: authenticate },
    async (request, reply) => {
      const userId = request.userId!;
      const body = request.body as SwitchBody;
      const { name, description, intervalDays } = body;

      if (!name || typeof intervalDays !== "number" || intervalDays <= 0) {
        const errorResponse: ErrorResponse = {
          error: "Campos obrigatórios estão faltando ou são inválidos",
          message:
            "Nome é obrigatório e intervalDays deve ser um número maior que 0.",
        };
        return reply.status(400).send(errorResponse);
      }

      try {
        const switchExists = await prisma.switch.findFirst({
          where: {
            name,
            userId: userId,
          },
        });

        if (switchExists) {
          const errorResponse: ErrorResponse = {
            error: "Nome já utilizado.",
            message: "Você já possui um switch com este nome.",
          };
          return reply.status(409).send(errorResponse);
        }

        const createdSwitch = await prisma.switch.create({
          data: {
            name,
            description,
            intervalDays,
            userId: userId,
          },
        });

        const switchResponse: SwitchResponse = {
          id: createdSwitch.id,
          name: createdSwitch.name,
          description: createdSwitch.description,
          intervalDays: createdSwitch.intervalDays,
          isActive: createdSwitch.isActive,
          createdAt: createdSwitch.createdAt,
          updatedAt: createdSwitch.updatedAt,
          lastCheckIn: createdSwitch.lastCheckIn,
        };

        return reply.status(201).send(switchResponse);
      } catch (error) {
        const errorResponse: ErrorResponse = {
          error: "Erro interno.",
          message: "Ocorreu um erro ao criar o switch.",
        };
        return reply.status(500).send(errorResponse);
      }
    }
  );
  server.get(
    "/switches",
    { preHandler: authenticate },
    async (request, reply) => {
      const userId = request.userId!;

      const switches = await prisma.switch.findMany({
        where: { userId },
      });

      const response: SwitchResponse[] = switches.map((sw) => ({
        id: sw.id,
        name: sw.name,
        description: sw.description,
        intervalDays: sw.intervalDays,
        isActive: sw.isActive,
        createdAt: sw.createdAt,
        updatedAt: sw.updatedAt,
        lastCheckIn: sw.lastCheckIn,
      }));
      return reply.send(response);
    }
  );

  server.get(
    "/switches/:id",
    { preHandler: authenticate },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const userId = request.userId!;

      const sw = await prisma.switch.findUnique({
        where: { id },
      });

      // Verifica se não existe ou se pertence a outro usuário
      if (!sw || sw.userId !== userId) {
        const errorResponse: ErrorResponse = {
          error: "Registro não encontrado.",
          message: "Não existe um switch com este id.",
        };
        return reply.status(404).send(errorResponse);
      }

      const response: SwitchResponse = {
        id: sw.id,
        name: sw.name,
        description: sw.description,
        intervalDays: sw.intervalDays,
        isActive: sw.isActive,
        createdAt: sw.createdAt,
        updatedAt: sw.updatedAt,
        lastCheckIn: sw.lastCheckIn,
      };
      return reply.send(response);
    }
  );

  server.post(
    "/switches/:id/checkin",
    { preHandler: authenticate },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const userId = request.userId!;

      const sw = await prisma.switch.findUnique({
        where: { id },
      });

      if (!sw || sw.userId !== userId) {
        const errorResponse: ErrorResponse = {
          error: "Registro não encontrado.",
          message: "Não existe um switch com este id.",
        };
        return reply.status(404).send(errorResponse);
      }

      const switchAtualizado = await prisma.switch.update({
        where: { id },
        data: { lastCheckIn: new Date() },
      });

      const response: SwitchResponse = {
        id: switchAtualizado.id,
        name: switchAtualizado.name,
        description: switchAtualizado.description,
        intervalDays: switchAtualizado.intervalDays,
        isActive: switchAtualizado.isActive,
        createdAt: switchAtualizado.createdAt,
        updatedAt: switchAtualizado.updatedAt,
        lastCheckIn: switchAtualizado.lastCheckIn,
      };
      return reply.send(response);
    }
  );

  server.delete(
    "/switches/:id",
    { preHandler: authenticate },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const userId = request.userId!;

      const sw = await prisma.switch.findUnique({
        where: { id },
      });

      if (!sw || sw.userId !== userId) {
        const errorResponse: ErrorResponse = {
          error: "Registro não encontrado.",
          message: "Não existe um switch com este id.",
        };
        return reply.status(404).send(errorResponse);
      }

      await prisma.switch.delete({
        where: { id },
      });

      return reply.status(204).send();
    }
  );

  server.patch(
    "/switches/:id",
    { preHandler: authenticate },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const userId = request.userId!;
      const body = request.body as Partial<SwitchBody>;

      const sw = await prisma.switch.findUnique({
        where: { id },
      });

      if (!sw || sw.userId !== userId) {
        const errorResponse: ErrorResponse = {
          error: "Registro não encontrado.",
          message: "Não existe um switch com este id.",
        };
        return reply.status(404).send(errorResponse);
      }

      const updatedSwitch = await prisma.switch.update({
        where: { id },
        data: {
          ...(body.name && { name: body.name }),
          ...(body.description !== undefined && {
            description: body.description,
          }),
          ...(body.intervalDays && { intervalDays: body.intervalDays }),
        },
      });

      const response: SwitchResponse = {
        id: updatedSwitch.id,
        name: updatedSwitch.name,
        description: updatedSwitch.description,
        intervalDays: updatedSwitch.intervalDays,
        isActive: updatedSwitch.isActive,
        createdAt: updatedSwitch.createdAt,
        updatedAt: updatedSwitch.updatedAt,
        lastCheckIn: updatedSwitch.lastCheckIn,
      };
      return reply.send(response);
    }
  );
}
