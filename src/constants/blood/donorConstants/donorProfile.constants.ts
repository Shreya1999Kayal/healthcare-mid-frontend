import type { DonorProfileFieldName } from "../../../types/type/blood/donorType/DonorProfile.type"
import type { DonorField } from "../../../types/type/blood/donorType/DonorVerification.type"


export const donorProfileFields: DonorField<DonorProfileFieldName>[] = [
  { name: "fullName", label: "Full name", required: true },
  // CHANGED: bloodGroup removed - the donor can't edit it
  { name: "phone", label: "Phone", required: true, type: "tel" },
  { name: "city", label: "City / area", required: true },
  { name: "bio", label: "Bio", type: "textarea", fullWidth: true },
]
