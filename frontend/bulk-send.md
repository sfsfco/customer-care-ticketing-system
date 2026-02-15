## Technical Task Prompt — Frontend Bulk Send Feature (Angular)

### Project Context

You are working on an **Angular 16** frontend for a **Customer Care System** used by support operators to manage player tickets.

The backend API already exposes:

* Ticket listing, filtering, and details
* Message creation for a single ticket
* Bulk send job creation and tracking endpoints

The frontend currently allows operators to:

* View tickets
* Open a single ticket
* Reply to a ticket individually

---

### Goal

Extend the frontend to support a **Bulk Send workflow** that allows operators to send the same reply to multiple unresolved tickets, while tracking progress and job history.

The solution must prioritize usability, clarity, and maintainability.

---

### Functional Requirements

#### Ticket Selection

* Allow operators to select multiple unresolved tickets from the ticket list.
* Support:

  * Individual ticket selection
  * “Select all unresolved tickets” option
* Clearly indicate selected tickets in the UI.

---

#### Bulk Send Action

* Provide a **Bulk Send** action button when at least one ticket is selected.
* On click:

  * Open a modal/dialog
  * Allow the operator to enter a single message
  * Confirm sending to the selected tickets

---

#### Bulk Send Job Creation

* On confirmation:

  * Call the backend endpoint to create a bulk send job.
  * Do not block the UI while processing.
  * Handle success and error responses gracefully.
* After job creation:

  * Redirect the operator to a Bulk Send Jobs view or show a success notification with navigation option.

---

### Bulk Send Jobs View

Implement a new section or page to manage bulk send jobs.

#### Job List

* Display a list of bulk send jobs retrieved from the backend.
* For each job show:

  * Job ID
  * Status (pending, running, completed, failed)
  * Last updated timestamp
* Support pagination if needed.

---

#### Job Details View

* Allow the operator to open a job detail view.
* Display:

  * Message content
  * Overall status
  * Progress information:

    * Total tickets
    * Succeeded count
    * Failed count
    * Remaining count
* Optionally display per-ticket results if available.

---

### Progress Updates

* Job progress must update **without requiring a full page refresh**.
* Use **polling** to refresh job status at a reasonable interval.
* Polling should:

  * Be stopped automatically when the job completes
  * Be cleaned up when navigating away from the view

Real-time technologies (WebSockets, SSE) are **not required**.

---

### UX Requirements

* Provide clear feedback for long-running operations.
* Avoid blocking the UI during job execution.
* Ensure operators can navigate away and return to see updated progress.
* Handle empty, loading, and error states cleanly.

---

### Architectural Guidelines

* Follow Angular best practices:

  * Use services for API communication
  * Keep components focused on presentation
  * Avoid large, multi-responsibility components
* Prefer reactive patterns (RxJS) for data flow and polling.
* Ensure subscriptions are properly managed and cleaned up.

---

### Non-Goals

* Do not implement real-time push updates (WebSockets).
* Do not refactor unrelated parts of the UI unless required.
* Do not redesign the entire ticketing interface.

---

### Deliverables

* Angular components for:

  * Ticket selection
  * Bulk send modal
  * Bulk send job list
  * Bulk send job details
* Services for:

  * Bulk send API communication
  * Polling job status
* Clean, readable, maintainable code
* Basic inline documentation where appropriate

---

### Evaluation Focus

The solution will be evaluated on:

* Correctness of the workflow
* User experience for large bulk operations
* Code structure and separation of concerns
* Proper handling of asynchronous operations
* Alignment with backend API contracts
