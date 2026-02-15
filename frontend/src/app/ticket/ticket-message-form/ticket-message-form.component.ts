import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';

export interface MessageSendEvent {
  text: string;
  senderType: 'operator' | 'customer';
  senderId: string;
}

@Component({
  selector: 'app-ticket-message-form',
  templateUrl: './ticket-message-form.component.html',
  styleUrls: ['./ticket-message-form.component.scss'],
})
export class TicketMessageFormComponent {
  @Input() disabled = false;
  @Output() messageSend = new EventEmitter<MessageSendEvent>();

  messageForm = this.fb.group({
    text: ['', [Validators.required]],
  });

  constructor(private fb: FormBuilder) {}

  onSubmit(): void {
    if (this.messageForm.invalid || this.disabled) return;

    const text = this.messageForm.get('text')?.value || '';

    this.messageSend.emit({
      text,
      senderType: 'operator',
      senderId: 'operator1', // In a real app, this would come from auth service
    });

    this.messageForm.reset();
  }
}
