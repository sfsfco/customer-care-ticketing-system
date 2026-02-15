import * as pg from "pg";
import {
  getPendingBulkSendJobs,
  getPendingJobTickets,
  updateJobTicketStatus,
  updateBulkSendJobStatus,
  incrementJobSuccessCount,
  incrementJobFailedCount,
  completeJob,
} from "../queries/bulk-send.queries";
import { addMessageToTicket } from "../queries/messages.queries";
import { isTicketUnresolved } from "../queries/tickets.queries";

type Logger = {
  info: (msg: string) => void;
  error: (msg: string) => void;
  debug: (msg: string) => void;
};

type BulkSendWorkerOptions = {
  db: pg.Pool;
  logger: Logger;
  pollIntervalMs?: number;
  batchSize?: number;
};

export class BulkSendWorker {
  private db: pg.Pool;
  private logger: Logger;
  private pollIntervalMs: number;
  private batchSize: number;
  private isRunning: boolean = false;
  private pollTimeout: NodeJS.Timeout | null = null;

  constructor(options: BulkSendWorkerOptions) {
    this.db = options.db;
    this.logger = options.logger;
    this.pollIntervalMs = options.pollIntervalMs ?? 5000;
    this.batchSize = options.batchSize ?? 10;
  }

  start(): void {
    if (this.isRunning) {
      return;
    }
    this.isRunning = true;
    this.logger.info("Bulk send worker started");
    this.poll();
  }

  stop(): void {
    this.isRunning = false;
    if (this.pollTimeout) {
      clearTimeout(this.pollTimeout);
      this.pollTimeout = null;
    }
    this.logger.info("Bulk send worker stopped");
  }

  private poll(): void {
    if (!this.isRunning) {
      return;
    }

    this.processJobs()
      .catch(error => {
        this.logger.error(`Error processing jobs: ${error.message}`);
      })
      .finally(() => {
        if (this.isRunning) {
          this.pollTimeout = setTimeout(() => this.poll(), this.pollIntervalMs);
        }
      });
  }

  private async processJobs(): Promise<void> {
    // Fetch pending or running jobs
    const jobs = await getPendingBulkSendJobs.run(
      { limit: 5 },
      this.db
    );

    for (const job of jobs) {
      await this.processJob(job);
    }
  }

  private async processJob(job: {
    id: number;
    messageText: string;
    senderId: string;
    status: string;
    totalTickets: number;
    succeededCount: number;
    failedCount: number;
  }): Promise<void> {
    this.logger.debug(`Processing job ${job.id}`);

    // Mark job as running if it's pending
    if (job.status === "pending") {
      await updateBulkSendJobStatus.run(
        { jobId: job.id, status: "running" },
        this.db
      );
    }

    // Get pending tickets for this job
    const pendingTickets = await getPendingJobTickets.run(
      { jobId: job.id, limit: this.batchSize },
      this.db
    );

    if (pendingTickets.length === 0) {
      // No more pending tickets, complete the job
      const result = await completeJob.run({ jobId: job.id }, this.db);
      if (result.length > 0) {
        this.logger.info(
          `Job ${job.id} completed with status: ${result[0].status}`
        );
      }
      return;
    }

    // Process each ticket in the batch
    for (const jobTicket of pendingTickets) {
      await this.processTicket(job, jobTicket);
    }
  }

  private async processTicket(
    job: { id: number; messageText: string; senderId: string },
    jobTicket: { id: number; ticketId: number }
  ): Promise<void> {
    try {
      // Check if ticket is still unresolved
      const [ticketStatus] = await isTicketUnresolved.run(
        { ticketId: jobTicket.ticketId },
        this.db
      );

      if (!ticketStatus?.ok) {
        // Ticket is resolved or doesn't exist, mark as failed
        await updateJobTicketStatus.run(
          {
            id: jobTicket.id,
            status: "failed",
            errorMessage: "Ticket is resolved or does not exist",
          },
          this.db
        );
        await incrementJobFailedCount.run({ jobId: job.id }, this.db);
        return;
      }

      // Send the message to the ticket
      await addMessageToTicket.run(
        {
          ticketId: jobTicket.ticketId,
          text: job.messageText,
          senderId: job.senderId,
          senderType: "operator",
        },
        this.db
      );

      // Mark ticket as succeeded
      await updateJobTicketStatus.run(
        {
          id: jobTicket.id,
          status: "succeeded",
          errorMessage: null,
        },
        this.db
      );
      await incrementJobSuccessCount.run({ jobId: job.id }, this.db);

      this.logger.debug(
        `Successfully sent message to ticket ${jobTicket.ticketId} for job ${job.id}`
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      // Mark ticket as failed
      await updateJobTicketStatus.run(
        {
          id: jobTicket.id,
          status: "failed",
          errorMessage,
        },
        this.db
      );
      await incrementJobFailedCount.run({ jobId: job.id }, this.db);

      this.logger.error(
        `Failed to process ticket ${jobTicket.ticketId} for job ${job.id}: ${errorMessage}`
      );
    }
  }
}
