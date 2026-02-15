import { Component, Input, TrackByFunction } from '@angular/core';
import { Message } from '../../api/Message';

@Component({
  selector: 'app-ticket-messages',
  templateUrl: './ticket-messages.component.html',
  styleUrls: ['./ticket-messages.component.scss'],
})
export class TicketMessagesComponent {
  @Input() messages: Message[] = [];

  trackByMessage: TrackByFunction<Message> = (index, item) => item.id;
}
