import type {
  DepartmentFilter,
  DepartmentFormErrors,
  DepartmentFormValues,
  DepartmentPayload, // CHANGED: for the backend body
  HospitalDepartment,
} from "../../../types/type/hospitalType/HospitalDepartment.type"

// One item per line -> array
const splitLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)

// currentId = department being edited (so it doesn't count as a duplicate of itself)
export const validateDepartment = (
  form: DepartmentFormValues,
  departments: HospitalDepartment[],
  currentId?: string,
): DepartmentFormErrors => {
  const errors: DepartmentFormErrors = {}

  if (!form.name) errors.name = "Pick a department"
  else if (departments.some((item) => item.name === form.name && item.id !== currentId)) {
    errors.name = `${form.name} is already added`
  }

  if (!form.head.trim()) errors.head = "Head doctor is required"
  // CHANGED: whole numbers only, same as the backend
  if (!Number.isInteger(Number(form.doctors)) || Number(form.doctors) < 1) errors.doctors = "Add at least 1 doctor"
  if (!form.floor.trim()) errors.floor = "Floor is required"
  if (!form.opdTimings.trim()) errors.opdTimings = "OPD timings are required"
  // CHANGED: phone is optional, but if filled it must be exactly 10 digits (same as the backend)
  if (form.phone.trim() && !/^\d{10}$/.test(form.phone.replace(/\s/g, ""))) errors.phone = "Enter a 10-digit phone number"

  return errors
}

export const toDepartmentForm = (department: HospitalDepartment): DepartmentFormValues => ({
  name: department.name,
  head: department.head,
  doctors: String(department.doctors),
  floor: department.floor,
  phone: department.phone,
  opdTimings: department.opdTimings,
  services: department.services.join("\n"),
})

// CHANGED: form -> backend body (replaces fromDepartmentForm, the backend now gives the id and status)
export const toDepartmentPayload = (form: DepartmentFormValues): DepartmentPayload => ({
  name: form.name,
  head: form.head.trim(),
  doctors: Number(form.doctors),
  floor: form.floor.trim(),
  phone: form.phone.replace(/\s/g, ""),
  opdTimings: form.opdTimings.trim(),
  services: splitLines(form.services),
})

// Status tab + search box (department or head doctor)
export const filterDepartments = (departments: HospitalDepartment[], search: string, filter: DepartmentFilter) => {
  const text = search.trim().toLowerCase()

  return departments.filter((department) => {
    const matchesFilter = filter === "all" || department.status === filter
    const matchesSearch =
      !text || department.name.toLowerCase().includes(text) || department.head.toLowerCase().includes(text)

    return matchesFilter && matchesSearch
  })
}