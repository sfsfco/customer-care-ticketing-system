import { Component, Input, OnInit } from '@angular/core';
import { TicketsService } from '../api/tickets.service';
import { Message, Ticket } from '../api/Message';
import { catchError, Observable, shareReplay, switchMap } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { MessageSendEvent } from './ticket-message-form/ticket-message-form.component';

/**
 * TicketComponent - Container/Smart Component
 * 
 * Responsibilities (SRP):
 * - Orchestrate data flow between child components
 * - Handle API calls and state management
 * - Coordinate user notifications
 * 
 * Child components handle their own presentation logic:
 * - TicketHeaderComponent: Display ticket info, emit resolve events
 * - TicketMessagesComponent: Display messages list
 * - TicketMessageFormComponent: Message input form, emit send events
 */
@Component({
  selector: 'app-ticket',
  templateUrl: './ticket.component.html',
  styleUrls: ['./ticket.component.scss']
})
export class TicketComponent implements OnInit {
  private _ticketId = 0;
  ticket$: Observable<Ticket> = new Observable();
  messages$: Observable<Message[]> = new Observable();

  @Input()
  set ticketId(ticketId: number) {
    this._ticketId = ticketId;
    this.loadTicketData();
  }

  get ticketId(): number {
    return this._ticketId;
  }

  constructor(
    private ticketsService: TicketsService,
    private snackBar: MatSnackBar,
    private router: Router,
  ) {}

  ngOnInit(): void {}

  onResolveTicket(ticketId: number): void {
    this.ticketsService.resolveTicket(ticketId).subscribe({
      next: () => {
        this.loadTicketData();
        this.snackBar.open('Ticket resolved', 'Close', { duration: 3000 });
      },
      error: () => {
        this.snackBar.open('Failed to resolve ticket', 'Close', { duration: 3000 });
      },
    });
  }

  onSendMessage(event: MessageSendEvent): void {
    this.ticketsService
      .addMessageToTicket(this._ticketId, event)
      .subscribe({
        next: () => {
          this.loadTicketData();
          this.snackBar.open('Message sent', 'Close', { duration: 3000 });
        },
        error: () => {
          this.snackBar.open('Failed to send message', 'Close', { duration: 3000 });
        },
      });
  }

  private loadTicketData(): void {
    this.ticket$ = this.ticketsService.getTicket(this._ticketId).pipe(
      shareReplay(1)
    );

    this.messages$ = this.ticket$.pipe(
      switchMap(({ id }) => this.ticketsService.getTicketMessages(id)),
      catchError((err, caught) => {
        this.router.navigate(['home', 'tickets', 'not-found']);
        return caught;
      }),
      shareReplay(1)
    );
  }
}
