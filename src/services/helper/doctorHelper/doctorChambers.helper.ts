import { DOCTOR_FEE_MAX } from "../../../constants/doctorConstants/doctorProfile.constants"
import type { ApiResponse } from "../../../types/interface/auth.interface"
// CHANGED: DoctorAppointment (mock type) removed, API type used
import { getAppointmentDay } from "./doctorAppointments.helper"
import type { DoctorApiAppointment } from "../../../types/type/doctorType/DoctorAppointments.type"
import type { DashboardChamber } from "../../../types/type/doctorType/DoctorDashboard.type"
import type {
  ChamberCounts,
  ChamberFormValues,
  ChamberRequest,
  DoctorChamber,
  HospitalOption,
} from "../../../types/type/doctorType/DoctorChambers.type"

// CHANGED: getHospital removed (it read the mock hospitalsList, the API now sends address/phone)

// ================= READ API RESPONSE ================= // CHANGED

export const getChambersFromResponse = (response: ApiResponse) => {
  const data = response.data as { chambers: DoctorChamber[] }
  return data.chambers ?? []
}

export const getChamberFromResponse = (response: ApiResponse) => {
  const data = response.data as { chamber: DoctorChamber }
  return data.chamber
}

export const getHospitalOptionsFromResponse = (response: ApiResponse) => {
  const data = response.data as { hospitals: HospitalOption[] }
  return data.hospitals ?? []
}

export const getDeletedChamberId = (response: ApiResponse) => {
  const data = response.data as { id: string }
  return data.id
}

// ================= FORM ================= // CHANGED

// Edit: chamber -> form text
export const toChamberForm = (chamber: DoctorChamber): ChamberFormValues => ({
  chamberType: chamber.chamberType,
  hospitalId: chamber.hospitalId ?? "",
  clinicName: chamber.chamberType === "clinic" ? chamber.name : "",
  address: chamber.chamberType === "clinic" ? chamber.address : "",
  city: chamber.chamberType === "clinic" ? chamber.city : "",
  pincode: chamber.chamberType === "clinic" ? chamber.pincode : "",
  phone: chamber.chamberType === "clinic" ? chamber.phone : "",
  room: chamber.room,
  fee: String(chamber.fee),
  available: chamber.available,
})

// Form -> POST/PUT body, only the fields of the chosen type (backend strips the others anyway)
export const toChamberRequest = (form: ChamberFormValues): ChamberRequest => {
  const common = {
    chamberType: form.chamberType,
    room: form.room.trim(),
    fee: Number(form.fee),
    available: form.available,
  }

  if (form.chamberType === "hospital") {
    return { ...common, hospitalId: form.hospitalId }
  }

  return {
    ...common,
    clinicName: form.clinicName.trim(),
    address: form.address.trim(),
    city: form.city.trim(),
    pincode: form.pincode.trim(),
    phone: form.phone.trim(),
  }
}

// Same rules as backend chamberSchema, so the user sees the error before the API call
export const getChamberFormError = (form: ChamberFormValues) => {
  if (form.chamberType === "hospital" && !form.hospitalId) return "Please select a hospital"

  if (form.chamberType === "clinic") {
    if (!form.clinicName.trim()) return "Clinic name is required"
    if (!form.address.trim()) return "Address is required"
    if (!form.city.trim()) return "City is required"
    if (!/^[0-9]{6}$/.test(form.pincode.trim())) return "Pincode must be exactly 6 digits"
    if (!/^[0-9]{10}$/.test(form.phone.trim())) return "Phone number must be exactly 10 digits"
  }

  if (form.fee.trim() === "") return "Fee is required"
  const fee = Number(form.fee)
  if (Number.isNaN(fee)) return "Fee must be a number"
  if (fee < 0) return "Fee cannot be negative"
  if (fee > DOCTOR_FEE_MAX) return `Fee cannot be more than ${DOCTOR_FEE_MAX}`

  return ""
}

// CHANGED: API chambers -> shape the topbar dropdown already uses (patients not in API yet)
export const toDashboardChambers = (chambers: DoctorChamber[]): DashboardChamber[] =>
  chambers.map((chamber) => ({ id: chamber.id, hospital: chamber.name, patients: 0 }))

// CHANGED: counts real bookings (cancelled ones are left out)
export const getChamberCounts = (chamberId: string, appointments: DoctorApiAppointment[]): ChamberCounts => {
  const active = appointments.filter(
    (appointment) => appointment.chamber?.id === chamberId && appointment.status !== "cancelled",
  )

  return {
    today: active.filter((appointment) => getAppointmentDay(appointment.date) === "today").length,
    upcoming: active.filter((appointment) => getAppointmentDay(appointment.date) === "upcoming").length,
  }
}
