export interface ConfirmPayload {
  message: string
  confirmText: string
  isDanger: boolean // true = red button
}

export interface ConfirmState extends ConfirmPayload {
  isOpen: boolean
}
