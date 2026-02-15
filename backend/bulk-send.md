
## Technical Task Prompt — Backend Bulk Send Feature

### Project Context

You are working on a Node.js backend built with **Fastify** and **PostgreSQL**.
The system manages support tickets created by players and handled by customer care operators.

The backend already supports:

* Creating, listing, replying to, resolving, and deleting tickets.
* Replying to a single ticket synchronously.

---

### Goal

Implement an **asynchronous bulk reply feature** that allows operators to send the same message to many unresolved tickets at once, while tracking progress and execution state.

The solution must be production-minded but intentionally simple. Do not over-engineer.

---

### Functional Requirements

* Operators can submit a bulk reply request containing:

  * A list of unresolved ticket IDs
  * A single message to be sent to all selected tickets
* The request must return immediately after job creation.
* Bulk processing must continue independently of the HTTP request lifecycle.
* The operation must continue even if the client refreshes or closes the browser.
* Operators must be able to:

  * View all bulk send jobs (running and completed)
  * Inspect the progress and outcome of a specific job
* Multiple bulk send jobs must be allowed to run concurrently.

---

### Data Model Requirements

Create two new database entities:

1. **Bulk Send Job**

   * Represents a single bulk send operation.
   * Stores:

     * Message content
     * Overall job status
     * Creation and update timestamps
     * Total number of tickets
     * Count of succeeded and failed tickets

2. **Bulk Send Job Ticket**

   * Represents the execution state of one ticket within a job.
   * Stores:

     * Reference to the bulk job
     * Ticket ID
     * Per-ticket status
     * Optional error information

The database must be the source of truth for job state and progress.

---

### API Requirements

Implement the following endpoints:

* **Create Bulk Send Job**

  * Accepts ticket IDs and message
  * Validates that tickets are unresolved
  * Persists the job and associated ticket records
  * Returns a job identifier immediately
  * Does not process tickets synchronously

* **List Bulk Send Jobs**

  * Returns paginated bulk send jobs
  * Allows filtering by job status

* **Get Bulk Send Job Details**

  * Returns:

    * Job metadata
    * Progress information (total, succeeded, failed, remaining)
    * Per-ticket execution results (optional but recommended)

---

### Background Processing Requirements

* Implement a background worker within the backend application.
* The worker must:

  * Periodically fetch pending or running bulk send jobs
  * Process tickets in small batches to avoid blocking
  * Use existing single-ticket reply logic
  * Persist progress after each batch
* Processing must be resilient to partial failures.
* A failure on one ticket must not abort the entire job.

---

### Execution Constraints

* Do not perform ticket processing inside the HTTP request handler.
* Do not rely on open connections or in-memory state for job tracking.
* Do not introduce external message queues or Redis for this task.
* Use PostgreSQL as the persistence and coordination mechanism.

---

### Scalability Considerations

* The design must safely handle thousands of tickets per job.
* Processing must be incremental and recoverable.
* The architecture should clearly allow future migration to a queue-based system if volume increases significantly.

---

### Error Handling

* Invalid or already resolved tickets must be rejected or skipped at job creation.
* Per-ticket failures must be recorded without stopping the job.
* Job status must accurately reflect completion, partial failure, or full failure.

---

### Documentation Requirements

Provide concise documentation explaining:

* The background processing approach
* Job lifecycle and status transitions
* Trade-offs made for simplicity
* How the design could evolve for very large-scale workloads (e.g., millions of tickets)

---

### Non-Goals

* Do not implement real-time updates via WebSockets.
* Do not introduce distributed queues or external workers.
* Do not refactor unrelated parts of the system.

---

### Deliverable

* Updated backend code implementing the above
* Database migrations
* Clear documentation of assumptions and design decisions
