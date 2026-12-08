import { useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { toast } from "sonner" // CHANGED
import { LocateFixed } from "lucide-react" // CHANGED
import HospitalFormField from "./HospitalFormField"
import SevaMap from "../common/map/SevaMap" // CHANGED
import { hospitalCardClass, hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { branchFields, emptyBranchForm } from "../../constants/hospitalConstants/hospitalBranch.constants"
import { toBranchForm, validateBranch } from "../../services/helper/hospitalHelper/hospitalBranch.helper"
import { getCurrentLocation } from "../../services/helper/common/location.helper" // CHANGED
import { makeMarker } from "../../services/helper/common/map.helper" // CHANGED
import type { BranchFormProps } from "../../types/interface/hospitalInterface/HospitalBranch.interface"
import type { BranchFieldName, BranchFormErrors, BranchFormValues } from "../../types/type/hospitalType/HospitalBranch.type"
import type { LatLng } from "../../types/type/map.type" // CHANGED

const inputClass = `${hospitalFieldClass} w-full`

const BranchForm = ({ branch, onSave, onCancel }: BranchFormProps) => {
  // Starts from the branch being edited, or empty for a new one
  const [form, setForm] = useState<BranchFormValues>(() => (branch ? toBranchForm(branch) : emptyBranchForm))
  const [errors, setErrors] = useState<BranchFormErrors>({})

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const name = e.target.name as BranchFieldName
    const value = e.target.value
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  // CHANGED: click on the map -> ER pin
  const pickPoint = (point: LatLng) => setForm((prev) => ({ ...prev, lat: point.lat, lng: point.lng }))

  // CHANGED: fill the pin from this device (when you are at the branch)
  const pickMyLocation = async () => {
    const { location, error } = await getCurrentLocation()
    if (location) pickPoint(location)
    else toast.error(error)
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = validateBranch(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    onSave(form)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={`${hospitalCardClass} grid gap-4 md:grid-cols-2`}>
      <h2 className="text-lg font-bold text-hospital-navy md:col-span-2">{branch ? "Edit branch" : "Add a new branch"}</h2>

      {branchFields.map((field) => (
        <HospitalFormField key={field.name} label={field.label} required className={field.fullWidth ? "md:col-span-2" : ""}>
          <input
            name={field.name}
            type={field.type ?? "text"}
            value={form[field.name]}
            onChange={handleChange}
            placeholder={field.placeholder}
            className={inputClass}
          />
          {errors[field.name] && <span className="mt-1 block text-xs font-semibold text-red-600">{errors[field.name]}</span>}
        </HospitalFormField>
      ))}

      <label className="flex items-center gap-2 text-sm font-semibold text-hospital-navy md:col-span-2">
        <input
          type="checkbox"
          checked={form.emergency24x7}
          onChange={(e) => setForm((prev) => ({ ...prev, emergency24x7: e.target.checked }))}
          className="h-4 w-4 accent-hospital-primary"
        />
        Emergency open 24x7
      </label>

      {/* CHANGED: ER location - patients get directions and ambulances find the ER from this pin */}
      <div className="flex flex-col gap-2 md:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-hospital-navy">ER location (click the map to drop the pin)</p>
          <button
            type="button"
            onClick={pickMyLocation}
            className="flex items-center gap-1 rounded-md border border-hospital-border px-3 py-1.5 text-xs font-semibold text-hospital-navy hover:bg-hospital-bg"
          >
            <LocateFixed size={14} /> Use my current location
          </button>
        </div>
        <SevaMap markers={makeMarker("branch", "hospital", form.lat, form.lng)} heightClass="h-64" onPick={pickPoint} />
        <p className="text-xs text-hospital-muted">
          {form.lat !== null && form.lng !== null
            ? `Pin set: ${form.lat.toFixed(5)}, ${form.lng.toFixed(5)}`
            : "No pin yet. Patients will get directions by address only."}
        </p>
      </div>

      <div className="flex flex-wrap gap-3 md:col-span-2">
        <button type="submit" className="rounded-md bg-hospital-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-hospital-primary-dark">
          {branch ? "Save changes" : "Add branch"}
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

export default BranchForm
