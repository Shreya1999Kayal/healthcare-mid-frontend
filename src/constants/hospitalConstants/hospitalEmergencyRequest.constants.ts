import type { AcceptDialogValues } from "../../types/type/hospitalType/HospitalEmergencyRequest.type"

// CHANGED: new file
export const HOSPITAL_REQUEST_POLL_MS = 15000 // new requests + live locations every 15s

export const emptyAcceptDialog: AcceptDialogValues = {
  open: false,
  requestId: "",
  ambulanceId: "",
  wardId: "",
  hospitalNote: "",
}
