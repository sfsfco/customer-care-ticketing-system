import { Component, OnInit, OnDestroy } from '@angular/core';
import { BulkSendService } from '../api/bulk-send.service';
import { BulkSendJob } from '../api/Message';
import { MatDialog } from '@angular/material/dialog';
import { BulkSendJobDetailModalComponent } from '../bulk-send-job-detail-modal/bulk-send-job-detail-modal.component';
import { Subject, interval, takeUntil, startWith, switchMap } from 'rxjs';

@Component({
  selector: 'app-bulk-send-history',
  templateUrl: './bulk-send-history.component.html',
  styleUrls: ['./bulk-send-history.component.scss'],
})
export class BulkSendHistoryComponent implements OnInit, OnDestroy {
  jobs: BulkSendJob[] = [];
  displayedColumns = ['id', 'status', 'updatedAt', 'message', 'actions'];
  isLoading = true;
  error: string | null = null;

  private destroy$ = new Subject<void>();
  private refreshInterval = 5000; // 5 seconds

  constructor(
    private bulkSendService: BulkSendService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    // Auto-refresh every 5 seconds to show updated progress
    interval(this.refreshInterval)
      .pipe(
        startWith(0),
        takeUntil(this.destroy$),
        switchMap(() => this.bulkSendService.getBulkSendJobs())
      )
      .subscribe({
        next: (response) => {
          this.jobs = response.jobs;
          this.isLoading = false;
          this.error = null;
        },
        error: (err) => {
          this.error = err.message || 'Failed to load bulk send jobs';
          this.isLoading = false;
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  openJobDetail(job: BulkSendJob): void {
    this.dialog.open(BulkSendJobDetailModalComponent, {
      width: '700px',
      maxHeight: '80vh',
      data: { jobId: job.id },
    });
  }

  getStatusDisplay(job: BulkSendJob): string {
    if (job.status === 'running') {
      const succeeded = job.succeededCount || 0;
      const failed = job.failedCount || 0;
      const remaining = job.totalTickets - succeeded - failed;
      return `In progress (Succeeded: ${succeeded} | Failed: ${failed} | Remaining: ${remaining})`;
    }
    return job.status.charAt(0).toUpperCase() + job.status.slice(1);
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending':
        return 'status-pending';
      case 'running':
        return 'status-in-progress';
      case 'completed':
        return 'status-completed';
      case 'failed':
        return 'status-failed';
      default:
        return '';
    }
  }

  truncateMessage(message: string, maxLength = 50): string {
    if (message.length <= maxLength) return message;
    return message.substring(0, maxLength) + '...';
  }
}
