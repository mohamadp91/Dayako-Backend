export interface ISmsSender {
  send(to: string, text: string): Promise<void>
}
