import { bankTypeOptions } from "../bloodBankConstants/bloodBankVerification.constants"
import type { BloodBankField } from "../../../types/type/blood/bloodBankType/BloodBankVerification.type"
import type { CampProfileFieldName } from "../../../types/type/blood/campType/CampProfile.type"

// CHANGED: camp labels, same names as the backend
export const campProfileFields: BloodBankField<CampProfileFieldName>[] = [
  { name: "bankName", label: "Camp name", required: true },
  { name: "bankType", label: "Camp type", required: true, options: bankTypeOptions },
  { name: "linkedHospital", label: "Linked hospital (hospital camp only)" },
  { name: "medicalOfficer", label: "Organiser name", required: true },
  { name: "officerRegNo", label: "Organiser registration no", required: true },
  { name: "phone", label: "Phone", required: true, type: "tel" },
  { name: "email", label: "Email", required: true, type: "email" },
  { name: "city", label: "City", required: true },
  { name: "address", label: "Full address", required: true, type: "textarea", fullWidth: true },
  { name: "about", label: "About", type: "textarea", fullWidth: true, placeholder: "A short line donors will see" },
]
