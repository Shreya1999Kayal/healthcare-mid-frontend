import type { BloodGroup } from "../../../../types/type/public/Blood.type"
import type { InventoryRow } from "../../../../types/type/blood/bloodBankType/BloodBankInventory.type"
import type { BloodBankRequest, BloodBankRequestFilter } from "../../../../types/type/blood/bloodBankType/BloodBankRequest.type"
import type {
  BloodBankPatientRequest,
  BloodBankPatientRequestFilter,
} from "../../../../types/type/blood/bloodBankType/BloodBankRequest.type" // CHANGED
import type { LatestRequestRow } from "../../../../types/type/blood/bloodBankType/BloodBankRequest.type" // CHANGED

export const filterBloodBankRequests = (requests: BloodBankRequest[], filter: BloodBankRequestFilter) =>
  filter === "all" ? requests : requests.filter((request) => request.status === filter)

export const countBloodBankRequests = (requests: BloodBankRequest[], filter: BloodBankRequestFilter) =>
  filterBloodBankRequests(requests, filter).length

export const getAvailableUnits = (rows: InventoryRow[], group: BloodGroup) => rows.find((row) => row.group === group)?.available ?? 0

// A request can be accepted only if enough units are available
export const canAcceptRequest = (request: BloodBankRequest, rows: InventoryRow[]) =>
  getAvailableUnits(rows, request.group) >= request.units

// 1 -> "1 unit", 3 -> "3 units"
export const unitsLabel = (units: number) => `${units} ${units === 1 ? "unit" : "units"}`

const closedStatuses = ["cancelled", "autoCancelled", "expired"]

// CHANGED: patient tabs
export const filterPatientRequests = (requests: BloodBankPatientRequest[], filter: BloodBankPatientRequestFilter) => {
  if (filter === "all") return requests
  if (filter === "closed") return requests.filter((request) => closedStatuses.includes(request.status))
  return requests.filter((request) => request.status === filter)
}

export const countPatientRequests = (requests: BloodBankPatientRequest[], filter: BloodBankPatientRequestFilter) =>
  filterPatientRequests(requests, filter).length

// CHANGED: hospital "requested" + patient "pending" = new requests
export const countNewRequests = (requests: BloodBankRequest[], patientRequests: BloodBankPatientRequest[]) => {
  const hospital = countBloodBankRequests(requests, "requested")
  const patient = countPatientRequests(patientRequests, "pending")
  return { hospital, patient, total: hospital + patient }
}

// CHANGED: both lists in one shape, newest first, first 3
export const buildLatestRequests = (requests: BloodBankRequest[], patientRequests: BloodBankPatientRequest[]) => {
  const hospitalRows: LatestRequestRow[] = requests
    .filter((request) => request.status === "requested")
    .map((request) => ({
      id: request.id,
      source: "hospital",
      name: request.hospitalName,
      group: request.group,
      units: request.units,
      urgency: request.urgency,
      requestedOn: request.requestedOn,
    }))

  const patientRows: LatestRequestRow[] = patientRequests
    .filter((request) => request.status === "pending")
    .map((request) => ({
      id: request.id,
      source: "patient",
      name: request.patient,
      group: request.group,
      units: request.units,
      urgency: request.urgency,
      requestedOn: request.requestedOn,
    }))

  // "2026-12-12" > "2026-12-01" works as plain text because the format is yyyy-mm-dd
  return [...hospitalRows, ...patientRows]
    .sort((a, b) => (a.requestedOn < b.requestedOn ? 1 : -1))
    .slice(0, 3)
}
