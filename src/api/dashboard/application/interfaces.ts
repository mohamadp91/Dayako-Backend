import type { Overview } from '../domain'
export interface RangeQuery {
  from?: string
  to?: string
}
export interface CsvFile {
  filename: string
  csv: string
}
export interface IGetOverview {
  execute(query: RangeQuery): Promise<Overview>
}
export interface IExportOrders {
  execute(query: RangeQuery): Promise<CsvFile>
}
export interface IExportProducts {
  execute(): Promise<CsvFile>
}
