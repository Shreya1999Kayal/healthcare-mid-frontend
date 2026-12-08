import { ALL_CHAMBERS } from "../../../constants/doctorConstants/doctorDashboard.constants"

// CHANGED: mock helpers removed, only what the API data needs

// "CBC, ECG" -> ["CBC", "ECG"]
export const splitList = (text: string) =>
  text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)

// Topbar chamber select (works for today list and past list)
export const filterConsultationsByChamber = <T extends { chamberId: string }>(items: T[], chamberId: string) =>
  chamberId === ALL_CHAMBERS ? items : items.filter((item) => item.chamberId === chamberId)