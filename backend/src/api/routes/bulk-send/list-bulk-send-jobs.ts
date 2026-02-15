import { FastifyInstance } from "fastify";
import { Type as T } from "@sinclair/typebox";
import { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import {
  listBulkSendJobs,
  countBulkSendJobs,
} from "../../../queries/bulk-send.queries";
import * as assert from "assert";

const querystring = T.Object({
  status: T.Optional(
    T.Union([
      T.Literal("pending"),
      T.Literal("running"),
      T.Literal("completed"),
      T.Literal("failed"),
    ])
  ),
  page: T.Optional(T.Number({ minimum: 1, default: 1 })),
  pageSize: T.Optional(T.Number({ minimum: 1, maximum: 100, default: 20 })),
});

const jobSchema = T.Object({
  id: T.Number(),
  messageText: T.String(),
  senderId: T.String(),
  status: T.String(),
  totalTickets: T.Number(),
  succeededCount: T.Number(),
  failedCount: T.Number(),
  createdAt: T.String({ format: "date-time" }),
  updatedAt: T.String({ format: "date-time" }),
  completedAt: T.Union([T.String({ format: "date-time" }), T.Null()]),
});

const response = T.Object({
  jobs: T.Array(jobSchema),
  pagination: T.Object({
    page: T.Number(),
    pageSize: T.Number(),
    total: T.Number(),
    totalPages: T.Number(),
  }),
});

export async function routeListBulkSendJobs(instance: FastifyInstance) {
  instance.withTypeProvider<TypeBoxTypeProvider>().route({
    method: "GET",
    url: "/bulk-send-jobs",
    schema: {
      tags: ["Bulk Send"],
      summary: "List bulk send jobs",
      description: "Retrieve a paginated list of bulk send jobs, optionally filtered by status.",
      querystring,
      response: { 200: response },
    },
    handler: async req => {
      const { status, page = 1, pageSize = 20 } = req.query;
      assert.ok(instance.db);

      const offset = (page - 1) * pageSize;

      const [jobs, countResult] = await Promise.all([
        listBulkSendJobs.run(
          {
            status: status ?? null,
            limit: pageSize,
            offset,
          },
          instance.db
        ),
        countBulkSendJobs.run({ status: status ?? null }, instance.db),
      ]);

      const total = countResult[0]?.total ?? 0;

      return {
        jobs: jobs.map(job => ({
          id: job.id,
          messageText: job.messageText,
          senderId: job.senderId,
          status: job.status,
          totalTickets: job.totalTickets,
          succeededCount: job.succeededCount,
          failedCount: job.failedCount,
          createdAt: job.createdAt.toISOString(),
          updatedAt: job.updatedAt.toISOString(),
          completedAt: job.completedAt?.toISOString() ?? null,
        })),
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      };
    },
  });
}
