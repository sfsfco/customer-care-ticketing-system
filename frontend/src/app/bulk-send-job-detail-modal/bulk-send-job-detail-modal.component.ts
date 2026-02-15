import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BulkSendService } from '../api/bulk-send.service';
import { BulkSendJobDetail, BulkSendJobTicket } from '../api/Message';
import { Subject, interval, takeUntil, startWith, switchMap } from 'rxjs';

export interface BulkSendJobDetailModalData {
  jobId: number;
}

@Component({
  selector: 'app-bulk-send-job-detail-modal',
  templateUrl: './bulk-send-job-detail-modal.component.html',
  styleUrls: ['./bulk-send-job-detail-modal.component.scss'],
})
export class BulkSendJobDetailModalComponent implements OnInit, OnDestroy {
  job: BulkSendJobDetail | null = null;
  isLoading = true;
  error: string | null = null;
  displayedColumns = ['ticketId', 'status', 'processedAt'];

  private destroy$ = new Subject<void>();
  private refreshInterval = 3000; // 3 seconds for more responsive updates

  constructor(
    private dialogRef: MatDialogRef<BulkSendJobDetailModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BulkSendJobDetailModalData,
    private bulkSendService: BulkSendService
  ) {}

  ngOnInit(): void {
    // Auto-refresh while job is in progress
    interval(this.refreshInterval)
      .pipe(
        startWith(0),
        takeUntil(this.destroy$),
        switchMap(() => this.bulkSendService.getBulkSendJob(this.data.jobId))
      )
      .subscribe({
        next: (job) => {
          this.job = job;
          this.isLoading = false;
          this.error = null;

          // Stop polling if job is completed or failed
          if (job.status === 'completed' || job.status === 'failed') {
            this.destroy$.next();
          }
        },
        error: (err) => {
          this.error = err.message || 'Failed to load job details';
          this.isLoading = false;
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onClose(): void {
    this.dialogRef.close();
  }

  getStatusDisplay(): string {
    if (!this.job) return '';

    if (this.job.status === 'running') {
      const succeeded = this.job.succeededCount || 0;
      const failed = this.job.failedCount || 0;
      const remaining = this.job.remainingCount || 0;
      return `In progress (Succeeded: ${succeeded} | Failed: ${failed} | Remaining: ${remaining})`;
    }

    if (this.job.status === 'completed') {
      const succeeded = this.job.succeededCount || 0;
      const failed = this.job.failedCount || 0;
      return `Completed (Succeeded: ${succeeded} | Failed: ${failed})`;
    }

    return this.job.status.charAt(0).toUpperCase() + this.job.status.slice(1);
  }

  getProgressPercentage(): number {
    if (!this.job) return 0;
    const total = this.job.totalTickets || 0;
    if (total === 0) return 0;
    const processed = (this.job.succeededCount || 0) + (this.job.failedCount || 0);
    return Math.round((processed / total) * 100);
  }

  getTicketStatusClass(status: string): string {
    switch (status) {
      case 'succeeded':
        return 'ticket-succeeded';
      case 'failed':
        return 'ticket-failed';
      case 'pending':
        return 'ticket-pending';
      default:
        return '';
    }
  }
}
