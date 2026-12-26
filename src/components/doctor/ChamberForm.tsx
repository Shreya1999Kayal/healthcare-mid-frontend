import type { ChangeEvent, FormEvent } from "react"
import AvailabilitySwitch from "./AvailabilitySwitch"
import DoctorFormField from "./DoctorFormField"
import { doctorCardClass, doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { chamberTypeOptions } from "../../constants/doctorConstants/doctorChambers.constants"
import type { ChamberFormProps } from "../../types/interface/doctorInterface/DoctorChambers.interface"
import type { ChamberFormValues } from "../../types/type/doctorType/DoctorChambers.type"

const inputClass = `${doctorFieldClass} w-full`

// CHANGED: file was a copy of PatientSummary - rebuilt as the Add / Edit chamber form
// CHANGED: only "clinic" type needs these (for "hospital" the API takes them from the hospital)
const clinicFields: { name: keyof ChamberFormValues; label: string }[] = [
  { name: "clinicName", label: "Clinic name" },
  { name: "address", label: "Address" },
  { name: "city", label: "City" },
  { name: "pincode", label: "Pincode" },
  { name: "phone", label: "Phone" },
]

const ChamberForm = ({ form, hospitalOptions, isEditing, isSaving, error, onChange, onSubmit, onCancel }: ChamberFormProps) => {
  // CHANGED: no useState - values live in Redux, every change goes to the page via onChange
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    onChange(e.target.name as keyof ChamberFormValues, e.target.value)
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit() // page checks the form, then calls POST or PUT
  }

  return (
    <form onSubmit={handleSubmit} className={`${doctorCardClass} flex flex-col gap-5`}>
      <h2 className="text-lg font-bold text-doctor-navy">{isEditing ? "Edit chamber" : "Add chamber"}</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <DoctorFormField label="Chamber type" required>
          <select name="chamberType" value={form.chamberType} onChange={handleChange} className={inputClass}>
            {chamberTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </DoctorFormField>

        {/* CHANGED: hospital type -> only hospitals that added this doctor (admin approved) */}
        {form.chamberType === "hospital" && (
          <DoctorFormField label="Hospital" required>
            <select name="hospitalId" value={form.hospitalId} onChange={handleChange} className={inputClass}>
              <option value="">Select hospital</option>
              {hospitalOptions.map((hospital) => (
                <option key={hospital.id} value={hospital.id}>
                  {hospital.name} ({hospital.city})
                </option>
              ))}
            </select>
            {/* CHANGED: explain the empty list */}
            {hospitalOptions.length === 0 && (
              <p className="mt-1 text-xs text-doctor-muted">
                No hospital has added you yet. Use "Clinic / other place", or ask the hospital to add you.
              </p>
            )}
          </DoctorFormField>
        )}

        {/* CHANGED: clinic type -> type the place details */}
        {form.chamberType === "clinic" &&
          clinicFields.map((field) => (
            <DoctorFormField key={field.name} label={field.label} required>
              <input
                name={field.name}
                value={String(form[field.name])}
                onChange={handleChange}
                className={inputClass}
              />
            </DoctorFormField>
          ))}

        <DoctorFormField label="Room / cabin">
          <input name="room" value={form.room} onChange={handleChange} className={inputClass} />
        </DoctorFormField>

        <DoctorFormField label="Fee (₹)" required>
          <input type="number" name="fee" value={form.fee} onChange={handleChange} className={inputClass} />
        </DoctorFormField>
      </div>

      {/* CHANGED: switch sends a boolean, not text */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-doctor-border px-4 py-3">
        <div>
          <p className="text-sm font-medium text-doctor-navy">Taking bookings</p>
          <p className="text-xs text-doctor-muted">Patients can book this chamber</p>
        </div>
        <AvailabilitySwitch
          checked={form.available}
          label="Taking bookings"
          onChange={() => onChange("available", !form.available)}
        />
      </div>

      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-md bg-doctor-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-doctor-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving..." : isEditing ? "Save changes" : "Add chamber"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-doctor-border px-5 py-2.5 text-sm font-semibold text-doctor-navy"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

export default ChamberForm