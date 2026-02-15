import { importProvidersFrom, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppComponent } from './app.component';
import { HomeComponent } from './home/home.component';
import { TicketsListComponent } from './tickets-list/tickets-list.component';
import { TicketComponent } from './ticket/ticket.component';
import { TicketHeaderComponent } from './ticket/ticket-header/ticket-header.component';
import { TicketMessagesComponent } from './ticket/ticket-messages/ticket-messages.component';
import { TicketMessageFormComponent } from './ticket/ticket-message-form/ticket-message-form.component';
import { TicketsService } from './api/tickets.service';
import { BulkSendService } from './api/bulk-send.service';
import { HttpClientModule } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatListModule } from "@angular/material/list";
import { MatToolbarModule } from "@angular/material/toolbar";
import { MatSidenavModule } from "@angular/material/sidenav";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatSnackBarModule } from "@angular/material/snack-bar";
import { MatSelectModule } from "@angular/material/select";
import { MatDialogModule } from "@angular/material/dialog";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatTableModule } from "@angular/material/table";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatDividerModule } from "@angular/material/divider";
import { TicketNotFoundComponent } from './ticket-not-found/ticket-not-found.component';
import { BulkSendModalComponent } from './bulk-send-modal/bulk-send-modal.component';
import { BulkSendHistoryComponent } from './bulk-send-history/bulk-send-history.component';
import { BulkSendJobDetailModalComponent } from './bulk-send-job-detail-modal/bulk-send-job-detail-modal.component';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    TicketsListComponent,
    TicketComponent,
    TicketHeaderComponent,
    TicketMessagesComponent,
    TicketMessageFormComponent,
    TicketNotFoundComponent,
    BulkSendModalComponent,
    BulkSendHistoryComponent,
    BulkSendJobDetailModalComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    ReactiveFormsModule,
    MatListModule,
    MatToolbarModule,
    MatSidenavModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatSelectModule,
    MatDialogModule,
    MatCheckboxModule,
    MatTableModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatDividerModule,
  ],
  providers: [
    importProvidersFrom(HttpClientModule),
    TicketsService,
    BulkSendService,
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
