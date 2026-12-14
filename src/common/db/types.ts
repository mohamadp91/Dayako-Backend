import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'

export type Database<TSchema extends Record<string, unknown> = Record<string, never>> = PgDatabase<
  PgQueryResultHKT,
  TSchema
>

export interface DatabaseHandle {
  readonly engine: 'postgres' | 'pglite'
  readonly db: Database
  close(): Promise<void>
}

export interface IDatabaseHealth {
  ping(): Promise<boolean>
}
