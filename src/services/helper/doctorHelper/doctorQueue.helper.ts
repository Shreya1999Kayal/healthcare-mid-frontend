import { ALL_CHAMBERS } from "../../../constants/doctorConstants/doctorDashboard.constants"
import type { QueueChamberGroup, QueueItem } from "../../../types/type/doctorType/DoctorQueue.type"

export const isInLine = (item: QueueItem) => item.status === "waiting" || item.status === "checked-in"

// Same order the API uses for "Call next": checked in first, then line order
export const sortLine = (items: QueueItem[]) =>
  items.filter(isInLine).sort((a, b) => {
    const aChecked = a.status === "checked-in" ? 0 : 1
    const bChecked = b.status === "checked-in" ? 0 : 1
    return aChecked - bChecked || a.order - b.order
  })

// Patient inside first, then the line, finished patients last
export const sortQueue = (items: QueueItem[]) => [
  ...items.filter((item) => item.status === "in-consultation"),
  ...sortLine(items),
  ...items.filter((item) => item.status === "done").sort((a, b) => a.token - b.token),
]

// Everyone ahead (plus the one inside) x average minutes
export const getWaitMinutes = (items: QueueItem[], id: string, avgMinutes: number) => {
  const position = sortLine(items).findIndex((item) => item.id === id)
  const inside = items.some((item) => item.status === "in-consultation") ? 1 : 0
  return (position + inside) * avgMinutes
}

// Topbar chamber select
export const filterQueueByChamber = (items: QueueItem[], chamberId: string) =>
  chamberId === ALL_CHAMBERS ? items : items.filter((item) => item.chamberId === chamberId)

// One board per chamber that has patients today
export const groupByChamber = (items: QueueItem[]): QueueChamberGroup[] => {
  const groups: Record<string, QueueChamberGroup> = {}
  items.forEach((item) => {
    if (!groups[item.chamberId]) {
      groups[item.chamberId] = { chamberId: item.chamberId, chamberName: item.chamberName, items: [] }
    }
    groups[item.chamberId].items.push(item)
  })
  return Object.values(groups)
}