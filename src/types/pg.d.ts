/* eslint-disable @typescript-eslint/no-explicit-any */
declare module 'pg' {
  export type QueryResultRow = any;
  export interface QueryResult<R extends QueryResultRow = any> {
    rows: R[];
    rowCount: number | null;
    command: string;
    oid: number;
    fields: any[];
  }
  export class Pool {
    constructor(config?: { connectionString?: string; max?: number });
    query<R extends QueryResultRow = any>(text: string, values?: unknown[]): Promise<QueryResult<R>>;
    end(): Promise<void>;
    connect(): Promise<any>;
  }
}
