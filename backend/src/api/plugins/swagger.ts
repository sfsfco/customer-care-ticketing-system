import { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";

export const swaggerPlugin = fp(async (instance: FastifyInstance) => {
  await instance.register(swagger, {
    openapi: {
      openapi: "3.0.0",
      info: {
        title: "Customer Care API",
        description:
          "API for CustomerCare operators to manage support tickets and reply to customer messages.",
        version: "1.0.0",
        contact: {
          name: "API Support",
        },
      },
      servers: [
        {
          url: "http://localhost:8000",
          description: "Development server",
        },
      ],
      tags: [
        {
          name: "Tickets",
          description: "Operations for managing support tickets",
        },
        {
          name: "Messages",
          description: "Operations for ticket messages",
        },
        {
          name: "Bulk Send",
          description: "Bulk message sending operations",
        },
      ],
      components: {
        schemas: {
          Ticket: {
            type: "object",
            properties: {
              id: { type: "integer" },
              subject: { type: "string" },
              status: { type: "string", enum: ["unresolved", "resolved"] },
              customerId: { type: "string" },
              createdAt: { type: "string", format: "date-time" },
              closedAt: { type: "string", format: "date-time", nullable: true },
            },
          },
          Message: {
            type: "object",
            properties: {
              id: { type: "integer" },
              senderType: { type: "string", enum: ["customer", "operator"] },
              senderId: { type: "string" },
              text: { type: "string" },
              createdAt: { type: "string", format: "date-time" },
            },
          },
          BulkSendJob: {
            type: "object",
            properties: {
              id: { type: "integer" },
              messageText: { type: "string" },
              senderId: { type: "string" },
              status: {
                type: "string",
                enum: ["pending", "running", "completed", "failed"],
              },
              totalTickets: { type: "integer" },
              succeededCount: { type: "integer" },
              failedCount: { type: "integer" },
              createdAt: { type: "string", format: "date-time" },
              updatedAt: { type: "string", format: "date-time" },
              completedAt: { type: "string", format: "date-time", nullable: true },
            },
          },
          Error: {
            type: "object",
            properties: {
              statusCode: { type: "integer" },
              error: { type: "string" },
              message: { type: "string" },
            },
          },
        },
      },
    },
  });

  await instance.register(swaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: true,
    },
    staticCSP: true,
    transformSpecificationClone: true,
  });
});
