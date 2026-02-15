import { FastifyInstance } from "fastify";
import { Type as T } from "@sinclair/typebox";
import { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import {
  createBulkSendJob,
  createBulkSendJobTickets,
  getUnresolvedTicketsByIds,
} from "../../../queries/bulk-send.queries";
import * as assert from "assert";
import { BadRequest } from "http-errors";

const body = T.Object({
  ticketIds: T.Array(T.Number(), { minItems: 1 }),
  message: T.String({ minLength: 1 }),
  senderId: T.String({ minLength: 1 }),
});

const response = T.Object({
  id: T.Number(),
  messageText: T.String(),
  senderId: T.String(),
  status: T.String(),
  totalTickets: T.Number(),
  succeededCount: T.Number(),
  failedCount: T.Number(),
  createdAt: T.String({ format: "date-time" }),
});

export async function routeCreateBulkSendJob(instance: FastifyInstance) {
  instance.withTypeProvider<TypeBoxTypeProvider>().route({
    method: "POST",
    url: "/bulk-send-jobs",
    schema: {
      tags: ["Bulk Send"],
      summary: "Create a bulk send job",
      description: "Create a new bulk send job to send the same message to multiple unresolved tickets. Returns immediately while processing continues in the background.",
      body,
      response: { 201: response },
    },
    handler: async (req, reply) => {
      const { ticketIds, message, senderId } = req.body;
      assert.ok(instance.db);

      // Validate that all tickets exist and are unresolved
      const unresolvedTickets = await getUnresolvedTicketsByIds.run(
        { ticketIds },
        instance.db
      );

      const unresolvedTicketIds = new Set(unresolvedTickets.map(t => t.id));
      const invalidTicketIds = ticketIds.filter(id => !unresolvedTicketIds.has(id));

      if (invalidTicketIds.length > 0) {
        throw new BadRequest(
          `The following tickets are either resolved or do not exist: ${invalidTicketIds.join(", ")}`
        );
      }

      // Remove duplicates
      const uniqueTicketIds = Array.from(new Set(ticketIds));

      // Create the bulk send job
      const jobs = await createBulkSendJob.run(
        {
          messageText: message,
          senderId,
          totalTickets: uniqueTicketIds.length,
        },
        instance.db
      );
      assert.ok(jobs.length === 1);
      const [job] = jobs;

      // Create the job ticket records
      await createBulkSendJobTickets.run(
        {
          jobId: job.id,
          ticketIds: uniqueTicketIds,
        },
        instance.db
      );

      reply.code(201);
      return {
        id: job.id,
        messageText: job.messageText,
        senderId: job.senderId,
        status: job.status,
        totalTickets: job.totalTickets,
        succeededCount: job.succeededCount,
        failedCount: job.failedCount,
        createdAt: job.createdAt.toISOString(),
      };
    },
  });
}
