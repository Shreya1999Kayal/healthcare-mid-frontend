import { campEventFields } from "../../../../constants/blood/campConstants/campEvent.constants"
import type {
  CampEvent,
  CampEventFormErrors,
  CampEventFormValues,
  CampEventPayload,
  CampEventView,
} from "../../../../types/type/blood/campType/CampEvent.type"

// CHANGED: getCampView / filterCampEvents / buildCampEvent removed - backend sends view

// backend sends soonest first; past tab shows the latest first
export const getCampsForView = (camps: CampEvent[], view: CampEventView) => {
  const list = camps.filter((camp) => camp.view === view)
  return view === "past" ? [...list].reverse() : list
}

export const campToFormValues = (camp: CampEvent): CampEventFormValues => ({
  title: camp.title,
  date: camp.date,
  startTime: camp.startTime,
  endTime: camp.endTime,
  venue: camp.venue,
  city: camp.city,
  address: camp.address,
  targetUnits: String(camp.targetUnits),
  partnerBankId: camp.partnerBank?.id ?? "",
  note: camp.note,
})

// same rules as bloodCampSchema + checkDateAndTime in the backend
export const validateCampEvent = (form: CampEventFormValues, today: string): CampEventFormErrors => {
  const errors: CampEventFormErrors = {}

  for (const field of campEventFields) {
    if (field.required && !form[field.name].trim()) errors[field.name] = `${field.label} is required`
  }

  if (!form.partnerBankId) errors.partnerBankId = "Choose a partner blood bank"

  if (form.targetUnits && (!/^\d+$/.test(form.targetUnits) || Number(form.targetUnits) < 1)) {
    errors.targetUnits = "Enter a whole number, at least 1"
  }

  if (form.date && today && form.date < today) errors.date = "Date can't be in the past"

  if (form.startTime && form.endTime && form.endTime <= form.startTime) {
    errors.endTime = "End time must be after start time"
  }

  return errors
}

export const buildCampPayload = (form: CampEventFormValues): CampEventPayload => ({
  ...form,
  title: form.title.trim(),
  venue: form.venue.trim(),
  city: form.city.trim(),
  address: form.address.trim(),
  note: form.note.trim(),
  targetUnits: Number(form.targetUnits),
})
