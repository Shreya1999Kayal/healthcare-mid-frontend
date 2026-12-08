import type { HospitalStaff, StaffFormValues } from "../../type/hospitalType/HospitalStaff.type"

export interface StaffTableProps {
  staff: HospitalStaff[]
  onEdit: (member: HospitalStaff) => void
  onToggleStatus: (member: HospitalStaff) => void
  onRemove: (member: HospitalStaff) => void
  // CHANGED: onResendInvite removed (staff don't log in)
}

export interface StaffFormProps {
  member?: HospitalStaff // empty when adding
  staff: HospitalStaff[] // used to stop duplicate emails
  onSave: (values: StaffFormValues) => void
  onCancel: () => void
}
