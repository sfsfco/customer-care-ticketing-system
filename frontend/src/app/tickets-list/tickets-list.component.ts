import { Component, OnInit } from '@angular/core';
import { TicketsService } from '../api/tickets.service';
import { Ticket } from '../api/Message';
import { concat, map, Observable, switchMap } from 'rxjs';
import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { BulkSendModalComponent } from '../bulk-send-modal/bulk-send-modal.component';

type ItemList = Ticket & { selected?: boolean };

@Component({
  selector: 'app-tickets-list',
  templateUrl: './tickets-list.component.html',
  styleUrls: ['./tickets-list.component.scss'],
})
export class TicketsListComponent implements OnInit {
  tickets$: Observable<ItemList[]> = new Observable();
  ticketsList: ItemList[] = [];
  selectedTickets: Set<number> = new Set();
  filterStatus = this.fb.control<'all' | 'resolved' | 'unresolved'>('all');

  constructor(
    private api: TicketsService,
    private fb: FormBuilder,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.tickets$ = concat(
      this.api.getTickets(),
      this.filterStatus.valueChanges.pipe(
        map((value) => {
          if (!value || value === 'all') return undefined;
          return value;
        }),
        switchMap((status) => this.api.getTickets(status))
      )
    );

    this.tickets$.subscribe((tickets) => {
      this.ticketsList = tickets.map((t) => ({
        ...t,
        selected: this.selectedTickets.has(t.id),
      }));
    });
  }

  toggleTicketSelection(ticket: ItemList, event: MatCheckboxChange): void {
    if (event.checked) {
      this.selectedTickets.add(ticket.id);
    } else {
      this.selectedTickets.delete(ticket.id);
    }

    // Update the ticket's selected state
    const ticketIndex = this.ticketsList.findIndex((t) => t.id === ticket.id);
    if (ticketIndex !== -1) {
      this.ticketsList[ticketIndex].selected = event.checked;
    }
  }

  selectAllUnresolved(): void {
    this.ticketsList
      .filter((t) => t.status === 'unresolved')
      .forEach((t) => {
        this.selectedTickets.add(t.id);
        t.selected = true;
      });
  }

  clearSelection(): void {
    this.selectedTickets.clear();
    this.ticketsList.forEach((t) => (t.selected = false));
  }

  getSelectedTicketIds(): number[] {
    return Array.from(this.selectedTickets);
  }

  onBulkSendClick(): void {
    const ticketIds = this.getSelectedTicketIds();
    if (ticketIds.length === 0) return;

    const dialogRef = this.dialog.open(BulkSendModalComponent, {
      width: '500px',
      data: { ticketIds },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.success) {
        this.clearSelection();
      }
    });
  }

  get hasSelection(): boolean {
    return this.selectedTickets.size > 0;
  }

  get selectionCount(): number {
    return this.selectedTickets.size;
  }
}
