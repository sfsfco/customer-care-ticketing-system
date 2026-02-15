-- Up Migration
CREATE TYPE bulk_send_job_status AS ENUM ('pending', 'running', 'completed', 'failed');
CREATE TYPE bulk_send_ticket_status AS ENUM ('pending', 'processing', 'succeeded', 'failed');

CREATE TABLE bulk_send_jobs (
    job_id SERIAL PRIMARY KEY,
    message_text VARCHAR NOT NULL,
    sender_id VARCHAR NOT NULL,
    status bulk_send_job_status NOT NULL DEFAULT 'pending',
    total_tickets INTEGER NOT NULL DEFAULT 0,
    succeeded_count INTEGER NOT NULL DEFAULT 0,
    failed_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP NULL
);

CREATE TABLE bulk_send_job_tickets (
    id SERIAL PRIMARY KEY,
    job_id INTEGER NOT NULL,
    ticket_id INTEGER NOT NULL,
    status bulk_send_ticket_status NOT NULL DEFAULT 'pending',
    error_message VARCHAR NULL,
    processed_at TIMESTAMP NULL,

    FOREIGN KEY (job_id)
        REFERENCES bulk_send_jobs(job_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (ticket_id)
        REFERENCES tickets(ticket_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE INDEX idx_bulk_send_job_tickets_job_id ON bulk_send_job_tickets(job_id);
CREATE INDEX idx_bulk_send_job_tickets_status ON bulk_send_job_tickets(status);
CREATE INDEX idx_bulk_send_jobs_status ON bulk_send_jobs(status);

-- Down Migration
DROP INDEX idx_bulk_send_jobs_status;
DROP INDEX idx_bulk_send_job_tickets_status;
DROP INDEX idx_bulk_send_job_tickets_job_id;
DROP TABLE bulk_send_job_tickets;
DROP TABLE bulk_send_jobs;
DROP TYPE bulk_send_ticket_status;
DROP TYPE bulk_send_job_status;
