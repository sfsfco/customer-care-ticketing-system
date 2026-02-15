export type Ticket = {
  id: number;
  subject: string;
  status: "unresolved" | "resolved";
  createdAt: Date;
};

export type Message = {
  id: number;
  senderType: "operator" | "customer";
  senderId: string;
  text: string;
  createdAt: Date;
};

export type BulkSendJob = {
  id: number;
  messageText: string;
  senderId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  totalTickets: number;
  succeededCount: number;
  failedCount: number;
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
};

export type BulkSendJobTicket = {
  id: number;
  ticketId: number;
  status: 'pending' | 'processing' | 'succeeded' | 'failed';
  errorMessage: string | null;
  processedAt: Date | null;
};

export type BulkSendJobDetail = BulkSendJob & {
  remainingCount: number;
  tickets: BulkSendJobTicket[];
};
