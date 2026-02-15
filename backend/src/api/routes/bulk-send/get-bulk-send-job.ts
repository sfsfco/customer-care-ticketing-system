import { FastifyInstance } from "fastify";
import { Type as T } from "@sinclair/typebox";
import { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import {
  getBulkSendJob,
  getBulkSendJobTickets,
} from "../../../queries/bulk-send.queries";
import * as assert from "assert";
import { NotFound } from "http-errors";

const params = T.Object({
  jobId: T.Number(),
});

const ticketSchema = T.Object({
  id: T.Number(),
  ticketId: T.Number(),
  status: T.String(),
  errorMessage: T.Union([T.String(), T.Null()]),
  processedAt: T.Union([T.String({ format: "date-time" }), T.Null()]),
});

const response = T.Object({
  id: T.Number(),
  messageText: T.String(),
  senderId: T.String(),
  status: T.String(),
  totalTickets: T.Number(),
  succeededCount: T.Number(),
  failedCount: T.Number(),
  remainingCount: T.Number(),
  createdAt: T.String({ format: "date-time" }),
  updatedAt: T.String({ format: "date-time" }),
  completedAt: T.Union([T.String({ format: "date-time" }), T.Null()]),
  tickets: T.Array(ticketSchema),
});

export async function routeGetBulkSendJob(instance: FastifyInstance) {
  instance.withTypeProvider<TypeBoxTypeProvider>().route({
    method: "GET",
    url: "/bulk-send-jobs/:jobId",
    schema: {
      tags: ["Bulk Send"],
      summary: "Get bulk send job details",
      description: "Retrieve detailed information about a specific bulk send job, including progress and per-ticket status.",
      params,
      response: { 200: response },
    },
    handler: async req => {
      const { jobId } = req.params;
      assert.ok(instance.db);

      const jobs = await getBulkSendJob.run({ jobId }, instance.db);
      if (jobs.length === 0) {
        throw new NotFound("Bulk send job not found");
      }

      const [job] = jobs;
      const tickets = await getBulkSendJobTickets.run({ jobId }, instance.db);

      const remainingCount =
        job.totalTickets - job.succeededCount - job.failedCount;

      return {
        id: job.id,
        messageText: job.messageText,
        senderId: job.senderId,
        status: job.status,
        totalTickets: job.totalTickets,
        succeededCount: job.succeededCount,
        failedCount: job.failedCount,
        remainingCount,
        createdAt: job.createdAt.toISOString(),
        updatedAt: job.updatedAt.toISOString(),
        completedAt: job.completedAt?.toISOString() ?? null,
        tickets: tickets.map(ticket => ({
          id: ticket.id,
          ticketId: ticket.ticketId,
          status: ticket.status,
          errorMessage: ticket.errorMessage,
          processedAt: ticket.processedAt?.toISOString() ?? null,
        })),
      };
    },
  });
}
