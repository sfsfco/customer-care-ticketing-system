import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, Subject, timer, switchMap, takeUntil, takeWhile, share } from 'rxjs';
import { BulkSendJob, BulkSendJobDetail, BulkSendJobTicket } from './Message';

type ApiBulkSendJob = {
  id: number;
  messageText: string;
  senderId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  totalTickets: number;
  succeededCount: number;
  failedCount: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
};

type ApiBulkSendJobDetail = ApiBulkSendJob & {
  remainingCount: number;
  tickets: Array<{
    id: number;
    ticketId: number;
    status: 'pending' | 'processing' | 'succeeded' | 'failed';
    errorMessage: string | null;
    processedAt: string | null;
  }>;
};

type ApiListResponse = {
  jobs: ApiBulkSendJob[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

@Injectable({
  providedIn: 'root',
})
export class BulkSendService {
  private baseUrl = 'http://localhost:8000/api/v1';

  constructor(private http: HttpClient) {}

  createBulkSendJob(ticketIds: number[], message: string, senderId: string): Observable<BulkSendJob> {
    return this.http
      .post<ApiBulkSendJob>(`${this.baseUrl}/bulk-send-jobs`, {
        ticketIds,
        message,
        senderId,
      })
      .pipe(map((job) => this.mapJob(job)));
  }

  getBulkSendJobs(
    status?: 'pending' | 'running' | 'completed' | 'failed',
    page = 1,
    pageSize = 20
  ): Observable<{ jobs: BulkSendJob[]; pagination: ApiListResponse['pagination'] }> {
    const params: Record<string, string | number> = { page, pageSize };
    if (status) {
      params['status'] = status;
    }
    return this.http.get<ApiListResponse>(`${this.baseUrl}/bulk-send-jobs`, { params }).pipe(
      map((response) => ({
        jobs: response.jobs.map((job) => this.mapJob(job)),
        pagination: response.pagination,
      }))
    );
  }

  getBulkSendJob(jobId: number): Observable<BulkSendJobDetail> {
    return this.http.get<ApiBulkSendJobDetail>(`${this.baseUrl}/bulk-send-jobs/${jobId}`).pipe(
      map((job) => this.mapJobDetail(job))
    );
  }

  /**
   * Polls for job status updates at the specified interval.
   * Automatically stops when the job is completed or failed.
   * @param jobId The job ID to poll
   * @param intervalMs Polling interval in milliseconds (default: 3000)
   * @param stop$ Optional subject to stop polling externally
   */
  pollJobStatus(
    jobId: number,
    intervalMs = 3000,
    stop$?: Subject<void>
  ): Observable<BulkSendJobDetail> {
    const stopSignal$ = stop$ || new Subject<void>();

    return timer(0, intervalMs).pipe(
      switchMap(() => this.getBulkSendJob(jobId)),
      takeWhile((job) => job.status === 'pending' || job.status === 'running', true),
      takeUntil(stopSignal$),
      share()
    );
  }

  private mapJob(job: ApiBulkSendJob): BulkSendJob {
    return {
      id: job.id,
      messageText: job.messageText,
      senderId: job.senderId,
      status: job.status,
      totalTickets: job.totalTickets,
      succeededCount: job.succeededCount,
      failedCount: job.failedCount,
      createdAt: new Date(job.createdAt),
      updatedAt: new Date(job.updatedAt),
      completedAt: job.completedAt ? new Date(job.completedAt) : null,
    };
  }

  private mapJobDetail(job: ApiBulkSendJobDetail): BulkSendJobDetail {
    return {
      ...this.mapJob(job),
      remainingCount: job.remainingCount,
      tickets: job.tickets.map((ticket) => ({
        id: ticket.id,
        ticketId: ticket.ticketId,
        status: ticket.status,
        errorMessage: ticket.errorMessage,
        processedAt: ticket.processedAt ? new Date(ticket.processedAt) : null,
      })),
    };
  }
}
