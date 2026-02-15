import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, Validators } from '@angular/forms';
import { BulkSendService } from '../api/bulk-send.service';

export interface BulkSendModalData {
  ticketIds: number[];
}

@Component({
  selector: 'app-bulk-send-modal',
  templateUrl: './bulk-send-modal.component.html',
  styleUrls: ['./bulk-send-modal.component.scss'],
})
export class BulkSendModalComponent {
  form = this.fb.group({
    message: ['', [Validators.required, Validators.minLength(1)]],
  });

  isSubmitting = false;
  error: string | null = null;

  constructor(
    private dialogRef: MatDialogRef<BulkSendModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BulkSendModalData,
    private fb: FormBuilder,
    private bulkSendService: BulkSendService
  ) {}

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (this.form.invalid || this.isSubmitting) return;

    this.isSubmitting = true;
    this.error = null;

    const message = this.form.get('message')?.value || '';
    // In a real app, senderId would come from authentication service
    const senderId = 'operator-1';

    this.bulkSendService
      .createBulkSendJob(this.data.ticketIds, message, senderId)
      .subscribe({
        next: (job) => {
          this.isSubmitting = false;
          this.dialogRef.close({ success: true, job });
        },
        error: (err) => {
          this.isSubmitting = false;
          this.error = err.message || 'Failed to create bulk send job';
        },
      });
  }
}
