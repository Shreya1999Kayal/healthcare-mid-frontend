import { bloodGroups } from "../../../../constants/public/bloods.constants"
import type { BloodGroup, BloodStock } from "../../../../types/type/public/Blood.type"
import type { InventoryRow, InventoryTotals, StockLevel } from "../../../../types/type/blood/bloodBankType/BloodBankInventory.type"
import type { BloodBankPatientRequest, BloodBankRequest } from "../../../../types/type/blood/bloodBankType/BloodBankRequest.type"
import type { ApiResponse } from "../../../../types/interface/auth.interface" // CHANGED
import type { BloodInventoryApiData } from "../../../../types/interface/blood/bloodBankInterface/BloodBankInventory.interface" // CHANGED
import { DEFAULT_LOW_STOCK_LIMIT } from "../../../../constants/blood/bloodBankConstants/bloodBankInventory.constants" // CHANGED

export const getStockLevel = (available: number, limit: number): StockLevel => {
  if (available === 0) return "out"
  if (available <= limit) return "low"
  return "ok"
}

// CHANGED: accepted but not delivered = reserved, for hospitals AND patients (same rule as backend getReservedMap)
export const getReservedUnits = (
  requests: BloodBankRequest[],
  patientRequests: BloodBankPatientRequest[],
  group: BloodGroup,
) => {
  const hospitalUnits = requests
    .filter((request) => request.status === "accepted" && request.group === group)
    .reduce((sum, request) => sum + request.units, 0)

  const patientUnits = patientRequests
    .filter((request) => (request.status === "accepted" || request.status === "dispatched") && request.group === group)
    .reduce((sum, request) => sum + request.units, 0)

  return hospitalUnits + patientUnits
}

// CHANGED: + patientRequests
export const buildInventoryRows = (
  stock: BloodStock,
  requests: BloodBankRequest[],
  patientRequests: BloodBankPatientRequest[],
  limit: number,
): InventoryRow[] =>
  bloodGroups.map((group) => {
    const reserved = getReservedUnits(requests, patientRequests, group)
    const available = Math.max(stock[group] - reserved, 0)
    return { group, total: stock[group], reserved, available, level: getStockLevel(available, limit) }
  })

export const getInventoryTotals = (rows: InventoryRow[]): InventoryTotals =>
  rows.reduce(
    (totals, row) => ({
      total: totals.total + row.total,
      reserved: totals.reserved + row.reserved,
      available: totals.available + row.available,
    }),
    { total: 0, reserved: 0, available: 0 },
  )

// Total units can't go below the units already reserved
export const validateStockUnits = (value: string, reserved: number) => {
  if (!/^\d+$/.test(value)) return "Enter a whole number"
  if (Number(value) < reserved) return `Can't be less than ${reserved} reserved units`
  return ""
}

// CHANGED: all groups at 0 (before the API answers)
export const emptyBloodStock = (): BloodStock => {
  const stock = {} as BloodStock
  bloodGroups.forEach((group) => {
    stock[group] = 0
  })
  return stock
}

// CHANGED: API { inventory: { groups: [{ group, totalUnits }], lowStockLimit } } -> BloodStock + limit
export const getBloodInventoryFromResponse = (response: ApiResponse) => {
  const data = response.data as { inventory?: BloodInventoryApiData } | undefined
  const stock = emptyBloodStock()
  const groups = data?.inventory?.groups ?? []
  groups.forEach((item) => {
    stock[item.group] = item.totalUnits
  })
  return { stock, lowStockLimit: data?.inventory?.lowStockLimit ?? DEFAULT_LOW_STOCK_LIMIT }
}
