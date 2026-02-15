import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Ticket } from '../../api/Message';

@Component({
  selector: 'app-ticket-header',
  templateUrl: './ticket-header.component.html',
  styleUrls: ['./ticket-header.component.scss'],
})
export class TicketHeaderComponent {
  @Input() ticket: Ticket | null = null;
  @Output() resolve = new EventEmitter<number>();

  onResolveClick(): void {
    if (this.ticket) {
      this.resolve.emit(this.ticket.id);
    }
  }

  get isResolved(): boolean {
    return this.ticket?.status === 'resolved';
  }
}
