# Project Changes Documentation

This document summarizes all the changes made to the Customer Care Ticketing System.

---

## Table of Contents

1. [Backend: Bulk Send Feature](#backend-bulk-send-feature)
2. [Backend: Swagger API Documentation](#backend-swagger-api-documentation)
3. [Frontend: Bulk Send Feature](#frontend-bulk-send-feature)
4. [Frontend: E2E Tests with Playwright](#frontend-e2e-tests-with-playwright)
5. [Bug Fix: Multiple API Requests](#bug-fix-multiple-api-requests)
6. [Refactor: Single Responsibility Principle](#refactor-single-responsibility-principle)

---

## Backend: Bulk Send Feature

**Branch:** `feature/bulk-send`

### Description
Implemented a bulk send feature that allows operators to send the same message to multiple tickets at once. The feature includes a background worker that processes jobs asynchronously.

### Database Changes

**New Tables:**
- `bulk_send_jobs` - Stores bulk send job metadata
- `bulk_send_job_tickets` - Stores individual ticket statuses within a job

**Migration File:** `migrations/1768747984000_table-bulk-send-jobs.sql`

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/bulk-send-jobs` | Create a new bulk send job |
| GET | `/api/v1/bulk-send-jobs` | List all bulk send jobs with pagination |
| GET | `/api/v1/bulk-send-jobs/:jobId` | Get detailed job info with ticket statuses |

### Files Created/Modified

```
backend/
├── migrations/
│   └── 1768747984000_table-bulk-send-jobs.sql  # NEW
├── src/
│   ├── api/
│   │   ├── plugins/
│   │   │   └── swagger.ts                       # NEW
│   │   └── routes/
│   │       ├── index.ts                         # MODIFIED
│   │       └── bulk-send/
│   │           ├── create-bulk-send-job.ts      # NEW
│   │           ├── get-bulk-send-job.ts         # NEW
│   │           └── list-bulk-send-jobs.ts       # NEW
│   ├── queries/
│   │   ├── bulk-send.sql                        # NEW
│   │   └── bulk-send.queries.ts                 # NEW
│   ├── workers/
│   │   └── bulk-send-worker.ts                  # NEW
│   └── index.ts                                 # MODIFIED
└── docker-compose.yaml                          # MODIFIED (health checks)
```

---

## Backend: Swagger API Documentation

**Branch:** `feature/swagger-collection`

### Description
Added OpenAPI 3.0 documentation using `@fastify/swagger` and `@fastify/swagger-ui`.

### Access
- Swagger UI: `http://localhost:8000/documentation`
- OpenAPI JSON: `http://localhost:8000/documentation/json`

### Files Created

```
backend/src/api/plugins/swagger.ts  # NEW
```

---

## Frontend: Bulk Send Feature

**Branch:** `feature/bulk-send`

### Description
Implemented the UI for the bulk send feature, allowing operators to:
- Select multiple unresolved tickets using checkboxes
- Send a bulk message to all selected tickets
- View bulk send job history
- Monitor job progress in real-time

### New Components

| Component | Purpose |
|-----------|---------|
| `BulkSendModalComponent` | Modal dialog for composing bulk messages |
| `BulkSendHistoryComponent` | Page showing all bulk send jobs |
| `BulkSendJobDetailModalComponent` | Modal showing job progress and ticket results |

### New Services

| Service | Purpose |
|---------|---------|
| `BulkSendService` | API client for bulk send endpoints |

### Files Created/Modified

```
frontend/src/app/
├── api/
│   ├── bulk-send.service.ts                           # NEW
│   └── Message.ts                                     # MODIFIED (added types)
├── bulk-send-modal/
│   ├── bulk-send-modal.component.ts                   # NEW
│   ├── bulk-send-modal.component.html                 # NEW
│   └── bulk-send-modal.component.scss                 # NEW
├── bulk-send-history/
│   ├── bulk-send-history.component.ts                 # NEW
│   ├── bulk-send-history.component.html               # NEW
│   └── bulk-send-history.component.scss               # NEW
├── bulk-send-job-detail-modal/
│   ├── bulk-send-job-detail-modal.component.ts        # NEW
│   ├── bulk-send-job-detail-modal.component.html      # NEW
│   └── bulk-send-job-detail-modal.component.scss      # NEW
├── tickets-list/
│   ├── tickets-list.component.ts                      # MODIFIED (selection)
│   ├── tickets-list.component.html                    # MODIFIED (checkboxes)
│   └── tickets-list.component.scss                    # MODIFIED (styles)
├── home/
│   ├── home.component.html                            # MODIFIED (history link)
│   └── home.component.scss                            # MODIFIED (toolbar)
├── app-routing.module.ts                              # MODIFIED (new route)
└── app.module.ts                                      # MODIFIED (declarations)
```

### New Route

| Path | Component |
|------|-----------|
| `/bulk-send-history` | `BulkSendHistoryComponent` |

---

## Frontend: E2E Tests with Playwright

**Branch:** `feature/e2e-tests`

### Description
Set up end-to-end testing using Playwright with comprehensive test coverage for all major features.

### Test Files

```
frontend/e2e/
├── home.spec.ts              # Home page tests
├── tickets-list.spec.ts      # Ticket list and selection tests
├── bulk-send-modal.spec.ts   # Bulk send modal tests
├── bulk-send-history.spec.ts # Bulk send history page tests
├── bulk-send-job-detail.spec.ts # Job detail modal tests
├── ticket-detail.spec.ts     # Ticket detail page tests
└── navigation.spec.ts        # Navigation and routing tests
```

### NPM Scripts Added

```json
{
  "e2e": "playwright test",
  "e2e:ui": "playwright test --ui",
  "e2e:headed": "playwright test --headed",
  "e2e:debug": "playwright test --debug",
  "e2e:report": "playwright show-report"
}
```

### Configuration

- **Test directory:** `./e2e`
- **Base URL:** `http://localhost:4200`
- **Browsers:** Chromium, Firefox, WebKit
- **Auto-starts:** Angular dev server before tests

---

## Bug Fix: Multiple API Requests

**Branch:** `bugfix/multiple-requests`

### Problem
Each time a ticket was selected, the API received multiple requests on the same `/api/v1/tickets/:ticketId` route.

### Root Cause
In `ticket.component.html`, the `ticket$` observable was subscribed to multiple times using the `async` pipe:

```html
{{ (ticket$ | async)?.subject }}           <!-- Subscription 1 -->
{{ (ticket$ | async)?.createdAt | date }}  <!-- Subscription 2 -->
[disabled]="(ticket$ | async)?.status..."  <!-- Subscription 3 -->
```

Each `| async` pipe creates a new subscription. Since HTTP calls are "cold" observables, each subscription triggers a new network request.

### Solution
Added `shareReplay(1)` to cache the HTTP response and share it among all subscribers:

```typescript
this.ticket$ = this.api.getTicket(this._ticketId).pipe(
  tap(ticket => { /* ... */ }),
  shareReplay(1)  // Cache and share the response
);
```

### Files Modified

```
frontend/src/app/ticket/ticket.component.ts  # Added shareReplay(1)
```

---

## Refactor: Single Responsibility Principle

**Branch:** `refactor/ticket-component-srp`

### Problem
The `TicketComponent` violated SRP by handling multiple responsibilities:
1. Ticket data loading
2. Messages list display
3. Message sending
4. Ticket resolution
5. Navigation/error handling
6. User notifications

### Solution
Split into focused components following the Container/Presentational pattern:

| Component | Type | Responsibility |
|-----------|------|----------------|
| `TicketComponent` | Smart/Container | Orchestration, API calls, state management |
| `TicketHeaderComponent` | Presentational | Display ticket info, emit resolve event |
| `TicketMessagesComponent` | Presentational | Display messages list |
| `TicketMessageFormComponent` | Presentational | Message input form, emit send event |

### New File Structure

```
frontend/src/app/ticket/
├── ticket.component.ts              # Container component
├── ticket.component.html
├── ticket.component.scss
├── ticket-header/
│   ├── ticket-header.component.ts
│   ├── ticket-header.component.html
│   └── ticket-header.component.scss
├── ticket-messages/
│   ├── ticket-messages.component.ts
│   ├── ticket-messages.component.html
│   └── ticket-messages.component.scss
└── ticket-message-form/
    ├── ticket-message-form.component.ts
    ├── ticket-message-form.component.html
    └── ticket-message-form.component.scss
```

### Benefits
- **Testability** - Each component can be unit tested in isolation
- **Reusability** - Child components can be reused elsewhere
- **Maintainability** - Changes are isolated to specific components
- **Clear data flow** - Parent passes data down via `@Input()`, children emit events via `@Output()`

---

## Summary of All Branches

| Branch | Type | Description |
|--------|------|-------------|
| `feature/bulk-send` | Feature | Backend bulk send implementation |
| `feature/swagger-collection` | Feature | API documentation |
| `feature/bulk-send` | Feature | Frontend bulk send UI |
| `feature/e2e-tests` | Feature | Playwright E2E tests |
| `bugfix/multiple-requests` | Bug Fix | Fix duplicate API requests |
| `refactor/ticket-component-srp` | Refactor | Split TicketComponent per SRP |

---

## How to Run

### Backend
```bash
cd backend
docker compose up
```

### Frontend
```bash
cd frontend
npm install
npm start
```

### E2E Tests
```bash
cd frontend
npm run e2e        # Headless
npm run e2e:ui     # Interactive UI
npm run e2e:headed # With visible browser
```

### API Documentation
Visit `http://localhost:8000/documentation` when backend is running.
