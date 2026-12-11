import type { BloodGroup, BloodStock } from "../../../type/public/Blood.type" // CHANGED: + BloodStock
import type { InventoryRow } from "../../../type/blood/bloodBankType/BloodBankInventory.type"

export interface BloodInventoryTableProps {
  rows: InventoryRow[]
  onUpdateStock: (group: BloodGroup, units: number) => void
}

export interface StockOverviewProps {
  rows: InventoryRow[]
  bankId: string
}

// CHANGED: what GET /blood-bank/inventory sends inside data.inventory
export interface BloodInventoryApiData {
  groups: { group: BloodGroup; totalUnits: number; reserved: number; available: number }[]
  totals: { total: number; reserved: number; available: number }
  lowStockLimit: number
}

// CHANGED: bloodInventory slice state
export interface BloodInventoryState {
  stock: BloodStock
  lowStockLimit: number
  isLoaded: boolean
  isLoading: boolean
  isError: string | null
}
