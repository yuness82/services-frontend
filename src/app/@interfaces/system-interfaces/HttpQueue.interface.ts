export interface ResponseQueue {
  id: string;
  action: CallableFunction;
  error?: CallableFunction;
}
