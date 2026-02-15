/* @name CreateBulkSendJob */
INSERT INTO bulk_send_jobs (message_text, sender_id, total_tickets)
VALUES (:messageText!, :senderId!, :totalTickets!)
RETURNING job_id as "id"
    , message_text as "messageText"
    , sender_id as "senderId"
    , status as "status"
    , total_tickets as "totalTickets"
    , succeeded_count as "succeededCount"
    , failed_count as "failedCount"
    , created_at as "createdAt"
    , updated_at as "updatedAt"
    , completed_at as "completedAt";

/* @name CreateBulkSendJobTickets */
INSERT INTO bulk_send_job_tickets (job_id, ticket_id)
SELECT :jobId!, unnest(:ticketIds::integer[])
RETURNING id
    , job_id as "jobId"
    , ticket_id as "ticketId"
    , status as "status";

/* @name ListBulkSendJobs */
SELECT job_id as "id"
    , message_text as "messageText"
    , sender_id as "senderId"
    , status as "status"
    , total_tickets as "totalTickets"
    , succeeded_count as "succeededCount"
    , failed_count as "failedCount"
    , created_at as "createdAt"
    , updated_at as "updatedAt"
    , completed_at as "completedAt"
FROM bulk_send_jobs
WHERE (:status::bulk_send_job_status IS NULL OR status = :status)
ORDER BY created_at DESC
LIMIT :limit!
OFFSET :offset!;

/* @name CountBulkSendJobs */
SELECT COUNT(*)::integer as "total"
FROM bulk_send_jobs
WHERE (:status::bulk_send_job_status IS NULL OR status = :status);

/* @name GetBulkSendJob */
SELECT job_id as "id"
    , message_text as "messageText"
    , sender_id as "senderId"
    , status as "status"
    , total_tickets as "totalTickets"
    , succeeded_count as "succeededCount"
    , failed_count as "failedCount"
    , created_at as "createdAt"
    , updated_at as "updatedAt"
    , completed_at as "completedAt"
FROM bulk_send_jobs
WHERE job_id = :jobId!;

/* @name GetBulkSendJobTickets */
SELECT id
    , job_id as "jobId"
    , ticket_id as "ticketId"
    , status as "status"
    , error_message as "errorMessage"
    , processed_at as "processedAt"
FROM bulk_send_job_tickets
WHERE job_id = :jobId!
ORDER BY id;

/* @name GetPendingBulkSendJobs */
SELECT job_id as "id"
    , message_text as "messageText"
    , sender_id as "senderId"
    , status as "status"
    , total_tickets as "totalTickets"
    , succeeded_count as "succeededCount"
    , failed_count as "failedCount"
FROM bulk_send_jobs
WHERE status IN ('pending', 'running')
ORDER BY created_at ASC
LIMIT :limit!;

/* @name GetPendingJobTickets */
SELECT id
    , job_id as "jobId"
    , ticket_id as "ticketId"
FROM bulk_send_job_tickets
WHERE job_id = :jobId!
  AND status = 'pending'
ORDER BY id
LIMIT :limit!;

/* @name UpdateJobTicketStatus */
UPDATE bulk_send_job_tickets
SET status = :status!::bulk_send_ticket_status
    , error_message = :errorMessage
    , processed_at = NOW()
WHERE id = :id!
RETURNING id;

/* @name UpdateBulkSendJobStatus */
UPDATE bulk_send_jobs
SET status = :status!::bulk_send_job_status
    , updated_at = NOW()
WHERE job_id = :jobId!
RETURNING job_id as "id";

/* @name IncrementJobSuccessCount */
UPDATE bulk_send_jobs
SET succeeded_count = succeeded_count + 1
    , updated_at = NOW()
WHERE job_id = :jobId!
RETURNING job_id as "id";

/* @name IncrementJobFailedCount */
UPDATE bulk_send_jobs
SET failed_count = failed_count + 1
    , updated_at = NOW()
WHERE job_id = :jobId!
RETURNING job_id as "id";

/* @name CompleteJob */
UPDATE bulk_send_jobs
SET status = CASE
        WHEN failed_count = 0 THEN 'completed'::bulk_send_job_status
        WHEN succeeded_count = 0 THEN 'failed'::bulk_send_job_status
        ELSE 'completed'::bulk_send_job_status
    END
    , completed_at = NOW()
    , updated_at = NOW()
WHERE job_id = :jobId!
RETURNING job_id as "id"
    , status as "status";

/* @name GetUnresolvedTicketsByIds */
SELECT ticket_id as "id"
FROM tickets
WHERE ticket_id = ANY(:ticketIds::integer[])
  AND status = 'unresolved';
