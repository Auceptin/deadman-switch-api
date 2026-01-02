import { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../hooks/authenticate.js";
import {
  SwitchBody,
  ErrorResponse,
  SwitchResponse,
  SwitchStatusResponse,
  MessageResponse,
  ExpiredSwitchResponse,
} from "../types/index.js";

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
    "/switches/expired",
    { preHandler: authenticate },
    async (request, reply) => {
      const userId = request.userId!;

      const switches = await prisma.switch.findMany({
        where: { userId },
        include: { messages: true },
      });

      const agora = new Date();

      const switchesExpirados = switches
        .filter((s) => {
          const ultimoCheckIn = new Date(s.lastCheckIn);
          const diferencaMs = agora.getTime() - ultimoCheckIn.getTime();
          const diferencaDias = diferencaMs / (24 * 60 * 60 * 1000);
          return diferencaDias > s.intervalDays;
        })
        .map((s) => {
          const ultimoCheckIn = new Date(s.lastCheckIn);
          const diferencaMs = agora.getTime() - ultimoCheckIn.getTime();
          const diferencaDias = diferencaMs / (24 * 60 * 60 * 1000);
          const intervaloMs = s.intervalDays * 24 * 60 * 60 * 1000;
          const expiresAt = new Date(ultimoCheckIn.getTime() + intervaloMs);
          const daysOverdue = Math.floor(diferencaDias - s.intervalDays);

          const messagesFormatted: MessageResponse[] = s.messages.map((m) => ({
            id: m.id,
            title: m.title,
            content: m.content,
            createdAt: m.createdAt,
            switchId: m.switchId,
          }));

          const response: ExpiredSwitchResponse = {
            id: s.id,
            name: s.name,
            description: s.description,
            intervalDays: s.intervalDays,
            isActive: s.isActive,
            lastCheckIn: s.lastCheckIn,
            expiresAt: expiresAt,
            daysOverdue: daysOverdue,
            messages: messagesFormatted,
          };

          return response;
        });

      return reply.send(switchesExpirados);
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

      if (body.intervalDays !== undefined && body.intervalDays < 1) {
        const errorResponse: ErrorResponse = {
          error: "Valor inválido.",
          message: "IntervalDays deve ser pelo menos 1.",
        };
        return reply.status(400).send(errorResponse);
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

  server.get(
    "/switches/:id/status",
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

      const agora = new Date();
      const ultimoCheckIn = new Date(sw.lastCheckIn);
      const diferencaMS = agora.getTime() - ultimoCheckIn.getTime();
      const diferencaDias = diferencaMS / (24 * 60 * 60 * 1000);

      const intervaloMs = sw.intervalDays * 24 * 60 * 60 * 1000;
      const expirado = diferencaDias > sw.intervalDays;
      const diasRestantes = Math.ceil(sw.intervalDays - diferencaDias);
      const expiraEm = new Date(ultimoCheckIn.getTime() + intervaloMs);

      const response: SwitchStatusResponse = {
        switchId: sw.id,
        isExpired: expirado,
        lastCheckIn: sw.lastCheckIn,
        intervalDays: sw.intervalDays,
        daysRemaining: diasRestantes,
        expiresAt: expiraEm,
      };
      return reply.send(response);
    }
  );
}
