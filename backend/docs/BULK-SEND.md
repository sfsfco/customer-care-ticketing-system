# Bulk Send Feature

## Overview

The bulk send feature allows customer care operators to send the same message to multiple unresolved tickets simultaneously. The feature is designed for production use with a focus on reliability and simplicity.

## Architecture

### Background Processing Approach

The feature uses an **in-process background worker** that:
- Polls the database every 5 seconds for pending or running jobs
- Processes tickets in small batches (default: 10 tickets per batch)
- Persists progress after each ticket to ensure recoverability
- Uses PostgreSQL as the source of truth for job state and progress

This approach was chosen for simplicity while still providing:
- Independence from the HTTP request lifecycle
- Resilience to client disconnections
- Recoverability after server restarts
- Concurrent job processing

### Data Model

#### Bulk Send Job
Stores the overall job metadata:
- `job_id`: Unique identifier
- `message_text`: The message to send
- `sender_id`: The operator ID
- `status`: `pending` → `running` → `completed|failed`
- `total_tickets`: Total number of tickets in the job
- `succeeded_count`: Number of successfully processed tickets
- `failed_count`: Number of failed tickets
- Timestamps for tracking

#### Bulk Send Job Ticket
Stores per-ticket execution state:
- `id`: Unique identifier
- `job_id`: Reference to the parent job
- `ticket_id`: The target ticket
- `status`: `pending` → `processing` → `succeeded|failed`
- `error_message`: Error details if failed
- `processed_at`: When the ticket was processed

## Job Lifecycle and Status Transitions

```
   ┌─────────┐
   │ pending │  (Job created, waiting for worker)
   └────┬────┘
        │
        ▼
   ┌─────────┐
   │ running │  (Worker is processing tickets)
   └────┬────┘
        │
        ├────────────────┐
        ▼                ▼
┌───────────┐     ┌──────────┐
│ completed │     │  failed  │
└───────────┘     └──────────┘
(All/some succeeded)  (All failed)
```

### Ticket Status Flow

```
pending → succeeded (message sent successfully)
        → failed (ticket resolved, doesn't exist, or error)
```

## API Endpoints

### Create Bulk Send Job

```
POST /api/v1/bulk-send-jobs
```

**Request Body:**
```json
{
  "ticketIds": [1, 2, 3],
  "message": "Thank you for contacting support!",
  "senderId": "operator-123"
}
```

**Response (201):**
```json
{
  "id": 1,
  "messageText": "Thank you for contacting support!",
  "senderId": "operator-123",
  "status": "pending",
  "totalTickets": 3,
  "succeededCount": 0,
  "failedCount": 0,
  "createdAt": "2026-01-18T12:00:00.000Z"
}
```

**Validation:**
- All ticket IDs must exist and be unresolved
- Returns 400 if any tickets are invalid

### List Bulk Send Jobs

```
GET /api/v1/bulk-send-jobs?status=running&page=1&pageSize=20
```

**Query Parameters:**
- `status` (optional): Filter by job status (`pending`, `running`, `completed`, `failed`)
- `page` (optional, default: 1): Page number
- `pageSize` (optional, default: 20, max: 100): Items per page

**Response (200):**
```json
{
  "jobs": [...],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 50,
    "totalPages": 3
  }
}
```

### Get Bulk Send Job Details

```
GET /api/v1/bulk-send-jobs/:jobId
```

**Response (200):**
```json
{
  "id": 1,
  "messageText": "Thank you for contacting support!",
  "senderId": "operator-123",
  "status": "running",
  "totalTickets": 3,
  "succeededCount": 2,
  "failedCount": 0,
  "remainingCount": 1,
  "createdAt": "2026-01-18T12:00:00.000Z",
  "updatedAt": "2026-01-18T12:01:00.000Z",
  "completedAt": null,
  "tickets": [
    {
      "id": 1,
      "ticketId": 101,
      "status": "succeeded",
      "errorMessage": null,
      "processedAt": "2026-01-18T12:00:30.000Z"
    },
    {
      "id": 2,
      "ticketId": 102,
      "status": "succeeded",
      "errorMessage": null,
      "processedAt": "2026-01-18T12:00:31.000Z"
    },
    {
      "id": 3,
      "ticketId": 103,
      "status": "pending",
      "errorMessage": null,
      "processedAt": null
    }
  ]
}
```

## Trade-offs Made for Simplicity

1. **In-process worker vs external queue**: Using an in-process worker avoids Redis/RabbitMQ complexity but limits horizontal scaling.

2. **Polling vs pub/sub**: Simple polling is used instead of PostgreSQL NOTIFY/LISTEN for easier implementation and debugging.

3. **Sequential ticket processing**: Tickets within a batch are processed sequentially to simplify error handling and avoid race conditions.

4. **No retry mechanism**: Failed tickets are marked as failed without automatic retries. Operators can create a new job if needed.

## Scaling Considerations

### Current Design (Thousands of tickets)

The current implementation handles thousands of tickets per job effectively:
- Incremental batch processing prevents memory issues
- Database indexes ensure efficient queries
- Progress is persisted after each ticket for reliability

### Future Evolution (Millions of tickets)

For very large-scale workloads, consider:

1. **External Message Queue**: Replace the in-process worker with Redis/RabbitMQ for distributed processing.

2. **Horizontal Scaling**: Run multiple worker instances with job locking to prevent duplicate processing.

3. **Chunked Job Creation**: For millions of tickets, split into multiple jobs or use cursor-based pagination for ticket loading.

4. **Dedicated Worker Service**: Separate the worker into its own microservice for independent scaling.

5. **Batch Inserts**: Use PostgreSQL COPY or bulk inserts for message creation instead of individual inserts.

## Configuration

The worker can be configured via constructor options:
- `pollIntervalMs`: How often to check for pending jobs (default: 5000ms)
- `batchSize`: Number of tickets to process per batch (default: 10)

These values balance responsiveness with database load.
