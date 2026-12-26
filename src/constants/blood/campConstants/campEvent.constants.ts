import type { BloodBankField } from "../../../types/type/blood/bloodBankType/BloodBankVerification.type"
import type { CampEventFieldName, CampEventFormValues, CampEventView } from "../../../types/type/blood/campType/CampEvent.type"

// CHANGED: 3 tabs (was Upcoming / Existing)
export const campViewOptions: { value: CampEventView; label: string }[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "today", label: "Today" },
  { value: "past", label: "Past" },
]

// CHANGED: empty message per tab
export const campEmptyMessages: Record<CampEventView, { title: string; message: string }> = {
  upcoming: { title: "No upcoming camps", message: "Create a camp to get started." },
  today: { title: "No camp today", message: "Camps planned for today show here." },
  past: { title: "No past camps", message: "Camps show here after they are held." },
}

// CHANGED: start/end time, address, target units added; unitsCollected removed (own modal now)
export const campEventFields: BloodBankField<CampEventFieldName>[] = [
  { name: "title", label: "Camp title", required: true, placeholder: "e.g. Winter Blood Donation Camp", fullWidth: true },
  { name: "date", label: "Date", required: true, type: "date" },
  { name: "targetUnits", label: "Target units", required: true, type: "number", placeholder: "e.g. 50" },
  { name: "startTime", label: "Start time", required: true, type: "time" },
  { name: "endTime", label: "End time", required: true, type: "time" },
  { name: "venue", label: "Venue", required: true },
  { name: "city", label: "City", required: true },
  { name: "address", label: "Address", fullWidth: true },
  { name: "note", label: "Note for donors", type: "textarea", fullWidth: true, placeholder: "e.g. Walk-ins welcome" },
]

export const emptyCampEventForm: CampEventFormValues = {
  title: "", date: "", startTime: "", endTime: "", venue: "", city: "",
  address: "", targetUnits: "", partnerBankId: "", note: "",
}

export const CAMP_CANCEL_REASON_MIN = 5

// CHANGED: mock campEvents removed - camps come from the API
