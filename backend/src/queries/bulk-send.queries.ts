/** Types generated for queries found in "src/queries/bulk-send.sql" */
import { PreparedQuery } from '@pgtyped/runtime';

export type bulk_send_job_status = 'completed' | 'failed' | 'pending' | 'running';

export type bulk_send_ticket_status = 'failed' | 'pending' | 'processing' | 'succeeded';

export type NumberOrString = number | string;

export type numberArray = (number)[];

/** 'CreateBulkSendJob' parameters type */
export interface ICreateBulkSendJobParams {
  messageText: string;
  senderId: string;
  totalTickets: number;
}

/** 'CreateBulkSendJob' return type */
export interface ICreateBulkSendJobResult {
  completedAt: Date | null;
  createdAt: Date;
  failedCount: number;
  id: number;
  messageText: string;
  senderId: string;
  status: bulk_send_job_status;
  succeededCount: number;
  totalTickets: number;
  updatedAt: Date;
}

/** 'CreateBulkSendJob' query type */
export interface ICreateBulkSendJobQuery {
  params: ICreateBulkSendJobParams;
  result: ICreateBulkSendJobResult;
}

const createBulkSendJobIR: any = {"usedParamSet":{"messageText":true,"senderId":true,"totalTickets":true},"params":[{"name":"messageText","required":true,"transform":{"type":"scalar"},"locs":[{"a":76,"b":88}]},{"name":"senderId","required":true,"transform":{"type":"scalar"},"locs":[{"a":91,"b":100}]},{"name":"totalTickets","required":true,"transform":{"type":"scalar"},"locs":[{"a":103,"b":116}]}],"statement":"INSERT INTO bulk_send_jobs (message_text, sender_id, total_tickets)\nVALUES (:messageText!, :senderId!, :totalTickets!)\nRETURNING job_id as \"id\"\n    , message_text as \"messageText\"\n    , sender_id as \"senderId\"\n    , status as \"status\"\n    , total_tickets as \"totalTickets\"\n    , succeeded_count as \"succeededCount\"\n    , failed_count as \"failedCount\"\n    , created_at as \"createdAt\"\n    , updated_at as \"updatedAt\"\n    , completed_at as \"completedAt\""};

/**
 * Query generated from SQL:
 * ```
 * INSERT INTO bulk_send_jobs (message_text, sender_id, total_tickets)
 * VALUES (:messageText!, :senderId!, :totalTickets!)
 * RETURNING job_id as "id"
 *     , message_text as "messageText"
 *     , sender_id as "senderId"
 *     , status as "status"
 *     , total_tickets as "totalTickets"
 *     , succeeded_count as "succeededCount"
 *     , failed_count as "failedCount"
 *     , created_at as "createdAt"
 *     , updated_at as "updatedAt"
 *     , completed_at as "completedAt"
 * ```
 */
export const createBulkSendJob = new PreparedQuery<ICreateBulkSendJobParams,ICreateBulkSendJobResult>(createBulkSendJobIR);


/** 'CreateBulkSendJobTickets' parameters type */
export interface ICreateBulkSendJobTicketsParams {
  jobId: number;
  ticketIds?: numberArray | null | void;
}

/** 'CreateBulkSendJobTickets' return type */
export interface ICreateBulkSendJobTicketsResult {
  id: number;
  jobId: number;
  status: bulk_send_ticket_status;
  ticketId: number;
}

/** 'CreateBulkSendJobTickets' query type */
export interface ICreateBulkSendJobTicketsQuery {
  params: ICreateBulkSendJobTicketsParams;
  result: ICreateBulkSendJobTicketsResult;
}

const createBulkSendJobTicketsIR: any = {"usedParamSet":{"jobId":true,"ticketIds":true},"params":[{"name":"jobId","required":true,"transform":{"type":"scalar"},"locs":[{"a":61,"b":67}]},{"name":"ticketIds","required":false,"transform":{"type":"scalar"},"locs":[{"a":77,"b":86}]}],"statement":"INSERT INTO bulk_send_job_tickets (job_id, ticket_id)\nSELECT :jobId!, unnest(:ticketIds::integer[])\nRETURNING id\n    , job_id as \"jobId\"\n    , ticket_id as \"ticketId\"\n    , status as \"status\""};

/**
 * Query generated from SQL:
 * ```
 * INSERT INTO bulk_send_job_tickets (job_id, ticket_id)
 * SELECT :jobId!, unnest(:ticketIds::integer[])
 * RETURNING id
 *     , job_id as "jobId"
 *     , ticket_id as "ticketId"
 *     , status as "status"
 * ```
 */
export const createBulkSendJobTickets = new PreparedQuery<ICreateBulkSendJobTicketsParams,ICreateBulkSendJobTicketsResult>(createBulkSendJobTicketsIR);


/** 'ListBulkSendJobs' parameters type */
export interface IListBulkSendJobsParams {
  limit: NumberOrString;
  offset: NumberOrString;
  status?: bulk_send_job_status | null | void;
}

/** 'ListBulkSendJobs' return type */
export interface IListBulkSendJobsResult {
  completedAt: Date | null;
  createdAt: Date;
  failedCount: number;
  id: number;
  messageText: string;
  senderId: string;
  status: bulk_send_job_status;
  succeededCount: number;
  totalTickets: number;
  updatedAt: Date;
}

/** 'ListBulkSendJobs' query type */
export interface IListBulkSendJobsQuery {
  params: IListBulkSendJobsParams;
  result: IListBulkSendJobsResult;
}

const listBulkSendJobsIR: any = {"usedParamSet":{"status":true,"limit":true,"offset":true},"params":[{"name":"status","required":false,"transform":{"type":"scalar"},"locs":[{"a":356,"b":362},{"a":406,"b":412}]},{"name":"limit","required":true,"transform":{"type":"scalar"},"locs":[{"a":446,"b":452}]},{"name":"offset","required":true,"transform":{"type":"scalar"},"locs":[{"a":461,"b":468}]}],"statement":"SELECT job_id as \"id\"\n    , message_text as \"messageText\"\n    , sender_id as \"senderId\"\n    , status as \"status\"\n    , total_tickets as \"totalTickets\"\n    , succeeded_count as \"succeededCount\"\n    , failed_count as \"failedCount\"\n    , created_at as \"createdAt\"\n    , updated_at as \"updatedAt\"\n    , completed_at as \"completedAt\"\nFROM bulk_send_jobs\nWHERE (:status::bulk_send_job_status IS NULL OR status = :status)\nORDER BY created_at DESC\nLIMIT :limit!\nOFFSET :offset!"};

/**
 * Query generated from SQL:
 * ```
 * SELECT job_id as "id"
 *     , message_text as "messageText"
 *     , sender_id as "senderId"
 *     , status as "status"
 *     , total_tickets as "totalTickets"
 *     , succeeded_count as "succeededCount"
 *     , failed_count as "failedCount"
 *     , created_at as "createdAt"
 *     , updated_at as "updatedAt"
 *     , completed_at as "completedAt"
 * FROM bulk_send_jobs
 * WHERE (:status::bulk_send_job_status IS NULL OR status = :status)
 * ORDER BY created_at DESC
 * LIMIT :limit!
 * OFFSET :offset!
 * ```
 */
export const listBulkSendJobs = new PreparedQuery<IListBulkSendJobsParams,IListBulkSendJobsResult>(listBulkSendJobsIR);


/** 'CountBulkSendJobs' parameters type */
export interface ICountBulkSendJobsParams {
  status?: bulk_send_job_status | null | void;
}

/** 'CountBulkSendJobs' return type */
export interface ICountBulkSendJobsResult {
  total: number | null;
}

/** 'CountBulkSendJobs' query type */
export interface ICountBulkSendJobsQuery {
  params: ICountBulkSendJobsParams;
  result: ICountBulkSendJobsResult;
}

const countBulkSendJobsIR: any = {"usedParamSet":{"status":true},"params":[{"name":"status","required":false,"transform":{"type":"scalar"},"locs":[{"a":63,"b":69},{"a":113,"b":119}]}],"statement":"SELECT COUNT(*)::integer as \"total\"\nFROM bulk_send_jobs\nWHERE (:status::bulk_send_job_status IS NULL OR status = :status)"};

/**
 * Query generated from SQL:
 * ```
 * SELECT COUNT(*)::integer as "total"
 * FROM bulk_send_jobs
 * WHERE (:status::bulk_send_job_status IS NULL OR status = :status)
 * ```
 */
export const countBulkSendJobs = new PreparedQuery<ICountBulkSendJobsParams,ICountBulkSendJobsResult>(countBulkSendJobsIR);


/** 'GetBulkSendJob' parameters type */
export interface IGetBulkSendJobParams {
  jobId: number;
}

/** 'GetBulkSendJob' return type */
export interface IGetBulkSendJobResult {
  completedAt: Date | null;
  createdAt: Date;
  failedCount: number;
  id: number;
  messageText: string;
  senderId: string;
  status: bulk_send_job_status;
  succeededCount: number;
  totalTickets: number;
  updatedAt: Date;
}

/** 'GetBulkSendJob' query type */
export interface IGetBulkSendJobQuery {
  params: IGetBulkSendJobParams;
  result: IGetBulkSendJobResult;
}

const getBulkSendJobIR: any = {"usedParamSet":{"jobId":true},"params":[{"name":"jobId","required":true,"transform":{"type":"scalar"},"locs":[{"a":364,"b":370}]}],"statement":"SELECT job_id as \"id\"\n    , message_text as \"messageText\"\n    , sender_id as \"senderId\"\n    , status as \"status\"\n    , total_tickets as \"totalTickets\"\n    , succeeded_count as \"succeededCount\"\n    , failed_count as \"failedCount\"\n    , created_at as \"createdAt\"\n    , updated_at as \"updatedAt\"\n    , completed_at as \"completedAt\"\nFROM bulk_send_jobs\nWHERE job_id = :jobId!"};

/**
 * Query generated from SQL:
 * ```
 * SELECT job_id as "id"
 *     , message_text as "messageText"
 *     , sender_id as "senderId"
 *     , status as "status"
 *     , total_tickets as "totalTickets"
 *     , succeeded_count as "succeededCount"
 *     , failed_count as "failedCount"
 *     , created_at as "createdAt"
 *     , updated_at as "updatedAt"
 *     , completed_at as "completedAt"
 * FROM bulk_send_jobs
 * WHERE job_id = :jobId!
 * ```
 */
export const getBulkSendJob = new PreparedQuery<IGetBulkSendJobParams,IGetBulkSendJobResult>(getBulkSendJobIR);


/** 'GetBulkSendJobTickets' parameters type */
export interface IGetBulkSendJobTicketsParams {
  jobId: number;
}

/** 'GetBulkSendJobTickets' return type */
export interface IGetBulkSendJobTicketsResult {
  errorMessage: string | null;
  id: number;
  jobId: number;
  processedAt: Date | null;
  status: bulk_send_ticket_status;
  ticketId: number;
}

/** 'GetBulkSendJobTickets' query type */
export interface IGetBulkSendJobTicketsQuery {
  params: IGetBulkSendJobTicketsParams;
  result: IGetBulkSendJobTicketsResult;
}

const getBulkSendJobTicketsIR: any = {"usedParamSet":{"jobId":true},"params":[{"name":"jobId","required":true,"transform":{"type":"scalar"},"locs":[{"a":205,"b":211}]}],"statement":"SELECT id\n    , job_id as \"jobId\"\n    , ticket_id as \"ticketId\"\n    , status as \"status\"\n    , error_message as \"errorMessage\"\n    , processed_at as \"processedAt\"\nFROM bulk_send_job_tickets\nWHERE job_id = :jobId!\nORDER BY id"};

/**
 * Query generated from SQL:
 * ```
 * SELECT id
 *     , job_id as "jobId"
 *     , ticket_id as "ticketId"
 *     , status as "status"
 *     , error_message as "errorMessage"
 *     , processed_at as "processedAt"
 * FROM bulk_send_job_tickets
 * WHERE job_id = :jobId!
 * ORDER BY id
 * ```
 */
export const getBulkSendJobTickets = new PreparedQuery<IGetBulkSendJobTicketsParams,IGetBulkSendJobTicketsResult>(getBulkSendJobTicketsIR);


/** 'GetPendingBulkSendJobs' parameters type */
export interface IGetPendingBulkSendJobsParams {
  limit: NumberOrString;
}

/** 'GetPendingBulkSendJobs' return type */
export interface IGetPendingBulkSendJobsResult {
  failedCount: number;
  id: number;
  messageText: string;
  senderId: string;
  status: bulk_send_job_status;
  succeededCount: number;
  totalTickets: number;
}

/** 'GetPendingBulkSendJobs' query type */
export interface IGetPendingBulkSendJobsQuery {
  params: IGetPendingBulkSendJobsParams;
  result: IGetPendingBulkSendJobsResult;
}

const getPendingBulkSendJobsIR: any = {"usedParamSet":{"limit":true},"params":[{"name":"limit","required":true,"transform":{"type":"scalar"},"locs":[{"a":318,"b":324}]}],"statement":"SELECT job_id as \"id\"\n    , message_text as \"messageText\"\n    , sender_id as \"senderId\"\n    , status as \"status\"\n    , total_tickets as \"totalTickets\"\n    , succeeded_count as \"succeededCount\"\n    , failed_count as \"failedCount\"\nFROM bulk_send_jobs\nWHERE status IN ('pending', 'running')\nORDER BY created_at ASC\nLIMIT :limit!"};

/**
 * Query generated from SQL:
 * ```
 * SELECT job_id as "id"
 *     , message_text as "messageText"
 *     , sender_id as "senderId"
 *     , status as "status"
 *     , total_tickets as "totalTickets"
 *     , succeeded_count as "succeededCount"
 *     , failed_count as "failedCount"
 * FROM bulk_send_jobs
 * WHERE status IN ('pending', 'running')
 * ORDER BY created_at ASC
 * LIMIT :limit!
 * ```
 */
export const getPendingBulkSendJobs = new PreparedQuery<IGetPendingBulkSendJobsParams,IGetPendingBulkSendJobsResult>(getPendingBulkSendJobsIR);


/** 'GetPendingJobTickets' parameters type */
export interface IGetPendingJobTicketsParams {
  jobId: number;
  limit: NumberOrString;
}

/** 'GetPendingJobTickets' return type */
export interface IGetPendingJobTicketsResult {
  id: number;
  jobId: number;
  ticketId: number;
}

/** 'GetPendingJobTickets' query type */
export interface IGetPendingJobTicketsQuery {
  params: IGetPendingJobTicketsParams;
  result: IGetPendingJobTicketsResult;
}

const getPendingJobTicketsIR: any = {"usedParamSet":{"jobId":true,"limit":true},"params":[{"name":"jobId","required":true,"transform":{"type":"scalar"},"locs":[{"a":106,"b":112}]},{"name":"limit","required":true,"transform":{"type":"scalar"},"locs":[{"a":157,"b":163}]}],"statement":"SELECT id\n    , job_id as \"jobId\"\n    , ticket_id as \"ticketId\"\nFROM bulk_send_job_tickets\nWHERE job_id = :jobId!\n  AND status = 'pending'\nORDER BY id\nLIMIT :limit!"};

/**
 * Query generated from SQL:
 * ```
 * SELECT id
 *     , job_id as "jobId"
 *     , ticket_id as "ticketId"
 * FROM bulk_send_job_tickets
 * WHERE job_id = :jobId!
 *   AND status = 'pending'
 * ORDER BY id
 * LIMIT :limit!
 * ```
 */
export const getPendingJobTickets = new PreparedQuery<IGetPendingJobTicketsParams,IGetPendingJobTicketsResult>(getPendingJobTicketsIR);


/** 'UpdateJobTicketStatus' parameters type */
export interface IUpdateJobTicketStatusParams {
  errorMessage?: string | null | void;
  id: number;
  status: bulk_send_ticket_status;
}

/** 'UpdateJobTicketStatus' return type */
export interface IUpdateJobTicketStatusResult {
  id: number;
}

/** 'UpdateJobTicketStatus' query type */
export interface IUpdateJobTicketStatusQuery {
  params: IUpdateJobTicketStatusParams;
  result: IUpdateJobTicketStatusResult;
}

const updateJobTicketStatusIR: any = {"usedParamSet":{"status":true,"errorMessage":true,"id":true},"params":[{"name":"status","required":true,"transform":{"type":"scalar"},"locs":[{"a":42,"b":49}]},{"name":"errorMessage","required":false,"transform":{"type":"scalar"},"locs":[{"a":98,"b":110}]},{"name":"id","required":true,"transform":{"type":"scalar"},"locs":[{"a":150,"b":153}]}],"statement":"UPDATE bulk_send_job_tickets\nSET status = :status!::bulk_send_ticket_status\n    , error_message = :errorMessage\n    , processed_at = NOW()\nWHERE id = :id!\nRETURNING id"};

/**
 * Query generated from SQL:
 * ```
 * UPDATE bulk_send_job_tickets
 * SET status = :status!::bulk_send_ticket_status
 *     , error_message = :errorMessage
 *     , processed_at = NOW()
 * WHERE id = :id!
 * RETURNING id
 * ```
 */
export const updateJobTicketStatus = new PreparedQuery<IUpdateJobTicketStatusParams,IUpdateJobTicketStatusResult>(updateJobTicketStatusIR);


/** 'UpdateBulkSendJobStatus' parameters type */
export interface IUpdateBulkSendJobStatusParams {
  jobId: number;
  status: bulk_send_job_status;
}

/** 'UpdateBulkSendJobStatus' return type */
export interface IUpdateBulkSendJobStatusResult {
  id: number;
}

/** 'UpdateBulkSendJobStatus' query type */
export interface IUpdateBulkSendJobStatusQuery {
  params: IUpdateBulkSendJobStatusParams;
  result: IUpdateBulkSendJobStatusResult;
}

const updateBulkSendJobStatusIR: any = {"usedParamSet":{"status":true,"jobId":true},"params":[{"name":"status","required":true,"transform":{"type":"scalar"},"locs":[{"a":35,"b":42}]},{"name":"jobId","required":true,"transform":{"type":"scalar"},"locs":[{"a":106,"b":112}]}],"statement":"UPDATE bulk_send_jobs\nSET status = :status!::bulk_send_job_status\n    , updated_at = NOW()\nWHERE job_id = :jobId!\nRETURNING job_id as \"id\""};

/**
 * Query generated from SQL:
 * ```
 * UPDATE bulk_send_jobs
 * SET status = :status!::bulk_send_job_status
 *     , updated_at = NOW()
 * WHERE job_id = :jobId!
 * RETURNING job_id as "id"
 * ```
 */
export const updateBulkSendJobStatus = new PreparedQuery<IUpdateBulkSendJobStatusParams,IUpdateBulkSendJobStatusResult>(updateBulkSendJobStatusIR);


/** 'IncrementJobSuccessCount' parameters type */
export interface IIncrementJobSuccessCountParams {
  jobId: number;
}

/** 'IncrementJobSuccessCount' return type */
export interface IIncrementJobSuccessCountResult {
  id: number;
}

/** 'IncrementJobSuccessCount' query type */
export interface IIncrementJobSuccessCountQuery {
  params: IIncrementJobSuccessCountParams;
  result: IIncrementJobSuccessCountResult;
}

const incrementJobSuccessCountIR: any = {"usedParamSet":{"jobId":true},"params":[{"name":"jobId","required":true,"transform":{"type":"scalar"},"locs":[{"a":104,"b":110}]}],"statement":"UPDATE bulk_send_jobs\nSET succeeded_count = succeeded_count + 1\n    , updated_at = NOW()\nWHERE job_id = :jobId!\nRETURNING job_id as \"id\""};

/**
 * Query generated from SQL:
 * ```
 * UPDATE bulk_send_jobs
 * SET succeeded_count = succeeded_count + 1
 *     , updated_at = NOW()
 * WHERE job_id = :jobId!
 * RETURNING job_id as "id"
 * ```
 */
export const incrementJobSuccessCount = new PreparedQuery<IIncrementJobSuccessCountParams,IIncrementJobSuccessCountResult>(incrementJobSuccessCountIR);


/** 'IncrementJobFailedCount' parameters type */
export interface IIncrementJobFailedCountParams {
  jobId: number;
}

/** 'IncrementJobFailedCount' return type */
export interface IIncrementJobFailedCountResult {
  id: number;
}

/** 'IncrementJobFailedCount' query type */
export interface IIncrementJobFailedCountQuery {
  params: IIncrementJobFailedCountParams;
  result: IIncrementJobFailedCountResult;
}

const incrementJobFailedCountIR: any = {"usedParamSet":{"jobId":true},"params":[{"name":"jobId","required":true,"transform":{"type":"scalar"},"locs":[{"a":98,"b":104}]}],"statement":"UPDATE bulk_send_jobs\nSET failed_count = failed_count + 1\n    , updated_at = NOW()\nWHERE job_id = :jobId!\nRETURNING job_id as \"id\""};

/**
 * Query generated from SQL:
 * ```
 * UPDATE bulk_send_jobs
 * SET failed_count = failed_count + 1
 *     , updated_at = NOW()
 * WHERE job_id = :jobId!
 * RETURNING job_id as "id"
 * ```
 */
export const incrementJobFailedCount = new PreparedQuery<IIncrementJobFailedCountParams,IIncrementJobFailedCountResult>(incrementJobFailedCountIR);


/** 'CompleteJob' parameters type */
export interface ICompleteJobParams {
  jobId: number;
}

/** 'CompleteJob' return type */
export interface ICompleteJobResult {
  id: number;
  status: bulk_send_job_status;
}

/** 'CompleteJob' query type */
export interface ICompleteJobQuery {
  params: ICompleteJobParams;
  result: ICompleteJobResult;
}

const completeJobIR: any = {"usedParamSet":{"jobId":true},"params":[{"name":"jobId","required":true,"transform":{"type":"scalar"},"locs":[{"a":300,"b":306}]}],"statement":"UPDATE bulk_send_jobs\nSET status = CASE\n        WHEN failed_count = 0 THEN 'completed'::bulk_send_job_status\n        WHEN succeeded_count = 0 THEN 'failed'::bulk_send_job_status\n        ELSE 'completed'::bulk_send_job_status\n    END\n    , completed_at = NOW()\n    , updated_at = NOW()\nWHERE job_id = :jobId!\nRETURNING job_id as \"id\"\n    , status as \"status\""};

/**
 * Query generated from SQL:
 * ```
 * UPDATE bulk_send_jobs
 * SET status = CASE
 *         WHEN failed_count = 0 THEN 'completed'::bulk_send_job_status
 *         WHEN succeeded_count = 0 THEN 'failed'::bulk_send_job_status
 *         ELSE 'completed'::bulk_send_job_status
 *     END
 *     , completed_at = NOW()
 *     , updated_at = NOW()
 * WHERE job_id = :jobId!
 * RETURNING job_id as "id"
 *     , status as "status"
 * ```
 */
export const completeJob = new PreparedQuery<ICompleteJobParams,ICompleteJobResult>(completeJobIR);


/** 'GetUnresolvedTicketsByIds' parameters type */
export interface IGetUnresolvedTicketsByIdsParams {
  ticketIds?: numberArray | null | void;
}

/** 'GetUnresolvedTicketsByIds' return type */
export interface IGetUnresolvedTicketsByIdsResult {
  id: number;
}

/** 'GetUnresolvedTicketsByIds' query type */
export interface IGetUnresolvedTicketsByIdsQuery {
  params: IGetUnresolvedTicketsByIdsParams;
  result: IGetUnresolvedTicketsByIdsResult;
}

const getUnresolvedTicketsByIdsIR: any = {"usedParamSet":{"ticketIds":true},"params":[{"name":"ticketIds","required":false,"transform":{"type":"scalar"},"locs":[{"a":60,"b":69}]}],"statement":"SELECT ticket_id as \"id\"\nFROM tickets\nWHERE ticket_id = ANY(:ticketIds::integer[])\n  AND status = 'unresolved'"};

/**
 * Query generated from SQL:
 * ```
 * SELECT ticket_id as "id"
 * FROM tickets
 * WHERE ticket_id = ANY(:ticketIds::integer[])
 *   AND status = 'unresolved'
 * ```
 */
export const getUnresolvedTicketsByIds = new PreparedQuery<IGetUnresolvedTicketsByIdsParams,IGetUnresolvedTicketsByIdsResult>(getUnresolvedTicketsByIdsIR);


