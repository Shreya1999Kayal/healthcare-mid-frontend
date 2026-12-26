// Same values the queue API sends
export type QueueStatus = "waiting" | "checked-in" | "in-consultation" | "done"

export type QueueAction = "check-in" | "skip" | "call-next" // CHANGED: "done" removed

export type QueueItem = {
  id: string // appointment id
  token: number // per chamber, in booking order
  order: number // place in line (skip moves it to the end)
  patientName: string
  patientEmail: string
  reason: string
  time: string
  chamberId: string
  chamberName: string
  status: QueueStatus
}

export type QueueChamberGroup = {
  chamberId: string
  chamberName: string
  items: QueueItem[]
}

export type DoctorQueueResponse = {
  queue: QueueItem[]
  avgMinutes: number
}