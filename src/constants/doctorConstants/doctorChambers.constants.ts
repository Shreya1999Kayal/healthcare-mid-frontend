import type { ChamberFormValues, ChamberType } from "../../types/type/doctorType/DoctorChambers.type"

// CHANGED: mock chamberDetails removed - chambers now come from the API (empty for a new doctor)

// CHANGED: same values as backend CHAMBER_TYPES
export const chamberTypeOptions: { value: ChamberType; label: string }[] = [
  { value: "hospital", label: "Hospital" },
  { value: "clinic", label: "Clinic / other place" },
]

// CHANGED: starting values for "Add chamber"
export const emptyChamberForm: ChamberFormValues = {
  chamberType: "hospital",
  hospitalId: "",
  clinicName: "",
  address: "",
  city: "",
  pincode: "",
  phone: "",
  room: "",
  fee: "",
  available: true,
}
