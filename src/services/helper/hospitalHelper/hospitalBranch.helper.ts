import type { BranchFilter, BranchFormErrors, BranchFormValues, BranchPayload, HospitalBranch } from "../../../types/type/hospitalType/HospitalBranch.type"

export const validateBranch = (form: BranchFormValues): BranchFormErrors => {
  const errors: BranchFormErrors = {}

  if (!form.name.trim()) errors.name = "Branch name is required"
  if (!form.manager.trim()) errors.manager = "Manager name is required"
  if (!form.city.trim()) errors.city = "City is required"
  if (!form.address.trim()) errors.address = "Address is required"
  if (!/^\d{6}$/.test(form.pincode.trim())) errors.pincode = "Enter a 6-digit pincode"
  // CHANGED: same rule as the backend (exactly 10 digits, spaces ignored)
  if (!/^\d{10}$/.test(form.phone.replace(/\s/g, ""))) errors.phone = "Enter a 10-digit phone number"
  // CHANGED: whole numbers only
  if (!Number.isInteger(Number(form.beds)) || Number(form.beds) <= 0) errors.beds = "Total beds must be a whole number more than 0"

  return errors
}

export const toBranchForm = (branch: HospitalBranch): BranchFormValues => ({
  name: branch.name,
  city: branch.city,
  address: branch.address,
  pincode: branch.pincode,
  phone: branch.phone,
  manager: branch.manager,
  beds: String(branch.beds),
  emergency24x7: branch.emergency24x7,
  lat: branch.lat ?? null, // CHANGED
  lng: branch.lng ?? null, // CHANGED
})

// CHANGED: form -> backend body
export const toBranchPayload = (form: BranchFormValues): BranchPayload => ({
  name: form.name.trim(),
  city: form.city.trim(),
  address: form.address.trim(),
  pincode: form.pincode.trim(),
  phone: form.phone.replace(/\s/g, ""),
  manager: form.manager.trim(),
  beds: Number(form.beds),
  emergency24x7: form.emergency24x7,
  lat: form.lat, // CHANGED: ER map pin
  lng: form.lng, // CHANGED
})

// Status tab + search box (name, city or manager)
export const filterBranches = (branches: HospitalBranch[], search: string, filter: BranchFilter) => {
  const text = search.trim().toLowerCase()

  return branches.filter((branch) => {
    const matchesFilter = filter === "all" || branch.status === filter
    const matchesSearch =
      !text ||
      branch.name.toLowerCase().includes(text) ||
      branch.city.toLowerCase().includes(text) ||
      branch.manager.toLowerCase().includes(text)

    return matchesFilter && matchesSearch
  })
}