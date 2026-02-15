import { api } from "./api";
// import { whenProcessExit } from "./lib/process/when-process-exit";
import fastify from "fastify";
import { env } from "./lib/env";
import { once } from "events";
import fastifyCors from "@fastify/cors";
import * as pg from "pg";
import { BulkSendWorker } from "./workers/bulk-send-worker";
import { swaggerPlugin } from "./api/plugins/swagger";

(async function () {
  const server = fastify({
    logger: { level: "debug" },
  })
    .register(fastifyCors)
    .register(swaggerPlugin)
    .register(api, {
      prefix: "/api/v1",
      db: {
        host: env.PGHOST,
        port: env.PGPORT,
        user: env.PGUSER,
        password: env.PGPASSWORD,
        database: env.PGDATABASE,
      },
    });

  // Create a separate pool for the background worker
  const workerPool = new pg.Pool({
    host: env.PGHOST,
    port: env.PGPORT,
    user: env.PGUSER,
    password: env.PGPASSWORD,
    database: env.PGDATABASE,
  });

  const bulkSendWorker = new BulkSendWorker({
    db: workerPool,
    logger: {
      info: (msg: string) => server.log.info(msg),
      error: (msg: string) => server.log.error(msg),
      debug: (msg: string) => server.log.debug(msg),
    },
    pollIntervalMs: 5000,
    batchSize: 10,
  });

  try {
    await server.listen({ host: "0.0.0.0", port: 8000 });
    bulkSendWorker.start();
    await Promise.race([once(process, "SIGINT"), once(process, "SIGTERM")]);
    server.log.info("Terminating...");
    bulkSendWorker.stop();
    await workerPool.end();
    await server.close();
  } catch (error) {
    server.log.error(error);
    process.exit(1);
  }
})().catch(console.error);
