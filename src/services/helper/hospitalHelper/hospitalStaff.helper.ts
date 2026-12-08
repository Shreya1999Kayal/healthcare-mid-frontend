import { staffPermissionOptions } from "../../../constants/hospitalConstants/hospitalStaff.constants"
import type {
  HospitalStaff,
  StaffFilter,
  StaffFormErrors,
  StaffFormValues,
  StaffPayload,
  StaffShift,
  StaffStatus,
} from "../../../types/type/hospitalType/HospitalStaff.type"

// "Riya Chatterjee" -> "RC"
export const getStaffInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase()

// "beds" -> "Beds and ICU"
export const getPermissionLabel = (section: string) =>
  staffPermissionOptions.find((option) => option.value === section)?.label ?? section

// currentId = person being edited (so the email doesn't count as a duplicate of itself)
export const validateStaff = (form: StaffFormValues, staff: HospitalStaff[], currentId?: string): StaffFormErrors => {
  const errors: StaffFormErrors = {}
  const email = form.email.trim().toLowerCase()

  if (form.name.trim().length < 2) errors.name = "Name is required" // CHANGED: min 2 like the backend

  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Enter a valid email"
  else if (staff.some((member) => member.email === email && member.id !== currentId)) errors.email = "This email is already used"

  if (!/^[0-9]{10}$/.test(form.phone.trim())) errors.phone = "Phone number must be exactly 10 digits" // CHANGED
  if (form.designation.trim().length < 2) errors.designation = "Designation is required" // CHANGED: replaces role

  return errors // CHANGED: permissions are optional (backend default is [])
}

export const toStaffForm = (member: HospitalStaff): StaffFormValues => ({
  name: member.name,
  email: member.email,
  phone: member.phone,
  designation: member.designation,
  department: member.department,
  shift: member.shift,
  status: member.status,
  permissions: member.permissions,
})

// CHANGED: body for POST / PUT (replaces fromStaffForm, the backend makes the id)
export const toStaffPayload = (form: StaffFormValues): StaffPayload => ({
  name: form.name.trim(),
  email: form.email.trim().toLowerCase(),
  phone: form.phone.trim(),
  designation: form.designation.trim(),
  department: form.department.trim(),
  shift: form.shift as StaffShift,
  status: form.status as StaffStatus,
  permissions: form.permissions,
})

// CHANGED: search (name, email, designation) + status pill
export const filterStaff = (staff: HospitalStaff[], search: string, filter: StaffFilter) => {
  const text = search.trim().toLowerCase()

  return staff.filter((member) => {
    const matchesSearch =
      !text ||
      member.name.toLowerCase().includes(text) ||
      member.email.includes(text) ||
      member.designation.toLowerCase().includes(text)
    const matchesStatus = filter === "all" || member.status === filter

    return matchesSearch && matchesStatus
  })
}
