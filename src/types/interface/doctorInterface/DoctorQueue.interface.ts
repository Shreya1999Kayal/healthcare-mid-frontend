import type { QueueAction, QueueItem, QueueStatus } from "../../type/doctorType/DoctorQueue.type"

export interface QueueStatusBadgeProps {
  status: QueueStatus
}

export interface QueueBoardProps {
  chamberId: string
  chamberName: string
  items: QueueItem[]
  avgMinutes: number
  updatingId: string | null
  onAction: (action: QueueAction, id: string) => void
  onNoShow: (id: string) => void // CHANGED
}

export interface DoctorQueueState {
  queue: QueueItem[]
  avgMinutes: number
  isLoading: boolean
  updatingId: string | null // appointment id, or chamber id while "Call next" runs
  error: string | null
}