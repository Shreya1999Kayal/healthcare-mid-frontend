import type {
  EmergencyRequestDialog,
  EmergencyRequestStatus,
  EmergencyRequestType,
} from "../../types/type/patientType/PatientEmergencyRequest.type"

// CHANGED: new file

export const PATIENT_REQUEST_POLL_MS = 15000 // open request -> reload every 15s (moves the 🚑 pin)
export const PATIENT_LIVE_SHARE_MS = 30000 // live location: at most one update every 30s

export const emergencyRequestTypeLabel: Record<EmergencyRequestType, string> = {
  ambulance: "Ambulance request",
  arrival: "I'm coming",
  bed: "Bed booking",
}

export const emergencyRequestStatusLabel: Record<EmergencyRequestStatus, string> = {
  pending: "Waiting",
  accepted: "Accepted",
  rejected: "Rejected",
  cancelled: "Cancelled",
  completed: "Completed",
  expired: "Expired",
}

const badge = "rounded-full px-2 py-0.5 text-xs font-semibold"

export const emergencyRequestStatusClass: Record<EmergencyRequestStatus, string> = {
  pending: `${badge} bg-amber-50 text-amber-700`,
  accepted: `${badge} bg-green-50 text-green-700`,
  rejected: `${badge} bg-red-50 text-red-600`,
  cancelled: `${badge} bg-gray-100 text-gray-600`,
  completed: `${badge} bg-blue-50 text-blue-700`,
  expired: `${badge} bg-gray-100 text-gray-600`,
}

export const emptyEmergencyDialog: EmergencyRequestDialog = {
  open: false,
  type: "ambulance",
  hospitalId: "",
  hospitalName: "",
  branchOptions: [],
  bedOptions: [],
  branchId: "",
  bedCategory: "",
  etaMinutes: "",
  note: "",
}

export const emergencyDialogTitle: Record<EmergencyRequestType, string> = {
  ambulance: "Request an ambulance",
  arrival: "Tell the ER you are coming",
  bed: "Book an emergency bed",
}

export const emergencyDialogHint: Record<EmergencyRequestType, string> = {
  ambulance: "Your location is sent so the ambulance can find you.",
  arrival: "The ER gets ready before you arrive.",
  bed: "If accepted, one bed is held for you for 30 minutes.",
}
