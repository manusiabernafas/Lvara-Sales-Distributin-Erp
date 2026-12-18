declare module 'node:sqlite' {
  export interface SQLInputValueMap {
    [key: string]: string | number | bigint | Uint8Array | null;
  }

  export type SQLValue = string | number | bigint | Uint8Array | null;

  export interface StatementSync {
    run(...params: SQLValue[]): { changes: number | bigint; lastInsertRowid: number | bigint };
    get(...params: SQLValue[]): Record<string, SQLValue> | undefined;
    all(...params: SQLValue[]): Array<Record<string, SQLValue>>;
  }

  export class DatabaseSync {
    constructor(path: string, options?: { open?: boolean; readOnly?: boolean });
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
  }
}
