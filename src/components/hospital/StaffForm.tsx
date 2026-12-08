import { useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import HospitalFormField from "./HospitalFormField"
import { hospitalCardClass, hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import {
  emptyStaffForm,
  staffPermissionOptions,
  staffShiftLabels,
  staffShiftOptions,
  staffStatusStyles,
} from "../../constants/hospitalConstants/hospitalStaff.constants" // CHANGED: role constants removed
import { toStaffForm, validateStaff } from "../../services/helper/hospitalHelper/hospitalStaff.helper"
import type { StaffFormProps } from "../../types/interface/hospitalInterface/HospitalStaff.interface"
import type { StaffFieldName, StaffFormErrors, StaffFormValues, StaffPermission } from "../../types/type/hospitalType/HospitalStaff.type"

const inputClass = `${hospitalFieldClass} w-full`

const StaffForm = ({ member, staff, onSave, onCancel }: StaffFormProps) => {
  // Starts from the person being edited, or empty for a new one
  const [form, setForm] = useState<StaffFormValues>(() => (member ? toStaffForm(member) : emptyStaffForm))
  const [errors, setErrors] = useState<StaffFormErrors>({})

  // CHANGED: one handler for inputs and selects (role handler removed)
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const name = e.target.name as StaffFieldName
    const value = e.target.value
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const togglePermission = (section: StaffPermission) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(section)
        ? prev.permissions.filter((item) => item !== section)
        : [...prev.permissions, section],
    }))
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = validateStaff(form, staff, member?.id)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    onSave(form)
  }

  const error = (name: StaffFieldName) =>
    errors[name] && <span className="mt-1 block text-xs font-semibold text-red-600">{errors[name]}</span>

  return (
    <form onSubmit={handleSubmit} noValidate className={`${hospitalCardClass} grid gap-4 md:grid-cols-2 xl:grid-cols-4`}>
      <div className="md:col-span-2 xl:col-span-4">
        <h2 className="text-lg font-bold text-hospital-navy">{member ? "Edit staff" : "Add a staff member"}</h2>
        <p className="text-sm text-hospital-muted">Staff records for this hospital. Staff don't log in yet.</p>
      </div>

      <HospitalFormField label="Full name" required>
        <input name="name" value={form.name} onChange={handleChange} className={inputClass} />
        {error("name")}
      </HospitalFormField>
      <HospitalFormField label="Email" required>
        <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="name@hospital.com" className={inputClass} />
        {error("email")}
      </HospitalFormField>
      <HospitalFormField label="Phone" required>
        {/* CHANGED: exactly 10 digits */}
        <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" maxLength={10} className={inputClass} />
        {error("phone")}
      </HospitalFormField>
      {/* CHANGED: designation replaces the role select */}
      <HospitalFormField label="Designation" required>
        <input name="designation" value={form.designation} onChange={handleChange} placeholder="Nurse, Receptionist..." className={inputClass} />
        {error("designation")}
      </HospitalFormField>
      {/* CHANGED: new fields */}
      <HospitalFormField label="Department">
        <input name="department" value={form.department} onChange={handleChange} placeholder="Cardiology" className={inputClass} />
      </HospitalFormField>
      <HospitalFormField label="Shift">
        <select name="shift" value={form.shift} onChange={handleChange} className={inputClass}>
          {staffShiftOptions.map((shift) => (
            <option key={shift} value={shift}>
              {staffShiftLabels[shift]}
            </option>
          ))}
        </select>
      </HospitalFormField>
      <HospitalFormField label="Status">
        <select name="status" value={form.status} onChange={handleChange} className={inputClass}>
          <option value="active">{staffStatusStyles.active.label}</option>
          <option value="inactive">{staffStatusStyles.inactive.label}</option>
        </select>
      </HospitalFormField>

      <fieldset className="md:col-span-2 xl:col-span-4">
        <legend className="mb-1 text-sm font-semibold text-hospital-navy">Sections they can manage</legend>
        <p className="mb-2 text-xs text-hospital-muted">Only saved for now, not checked yet.</p>
        <div className="flex flex-wrap gap-2">
          {staffPermissionOptions.map((option) => {
            const checked = form.permissions.includes(option.value)

            return (
              <label
                key={option.value}
                className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm ${
                  checked ? "border-hospital-primary bg-hospital-bg-soft font-semibold text-hospital-primary-dark" : "border-hospital-border text-hospital-navy"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => togglePermission(option.value)}
                  className="accent-hospital-primary"
                />
                {option.label}
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-3 md:col-span-2 xl:col-span-4">
        <button type="submit" className="rounded-md bg-hospital-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-hospital-primary-dark">
          {member ? "Save changes" : "Add staff"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-hospital-border bg-white px-5 py-2.5 text-sm font-semibold text-hospital-navy hover:bg-hospital-bg"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

export default StaffForm
