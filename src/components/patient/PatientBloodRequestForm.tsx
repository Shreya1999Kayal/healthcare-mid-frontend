import type { ChangeEvent, FormEvent } from "react"
import PatientFormField from "./PatientFormField"
import {
  patientCardClass,
  patientFieldClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { PATIENT_BLOOD_FILE_MAX_MB, PATIENT_MAX_BLOOD_UNITS } from "../../constants/patientConstants/patientCare.constants"
import { bloodGroups } from "../../constants/public/bloods.constants"
import { bloodComponentLabels, urgencyStyles } from "../../constants/hospitalConstants/hospitalBlood.constants"
import { hasErrors } from "../../services/helper/patientHelper/patientDashboard.helper"
import { validateBloodRequest } from "../../services/helper/patientHelper/patientCare.helper"
import { getPatientTodayIso } from "../../services/helper/patientHelper/patientDoctor.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  changeBloodRequestField,
  closeBloodRequestForm,
  goToBloodProviderStep,
  setBloodFileName,
  setBloodRequestFormErrors,
} from "../../store/slice/patientBloodRequest.slice"
import type { PatientBloodFilesProps } from "../../types/interface/patientInterface/PatientBloodRequest.interface"
import type { PatientBloodFileKey, PatientBloodRequestValues } from "../../types/type/patientType/PatientCare.type"

const FILE_ACCEPT = "application/pdf,image/jpeg,image/png,image/webp"
const fileInputClass = `${patientFieldClass} file:mr-3 file:rounded file:border-0 file:bg-patient-bg-soft file:px-3 file:py-1 file:text-patient-primary-dark`

// CHANGED: step 1 - blood bank dropdown removed, 2 uploads added, "Next" instead of "Send"
const PatientBloodRequestForm = ({ filesRef }: PatientBloodFilesProps) => {
  const dispatch = useAppDispatch()
  const { form, formErrors, fileNames } = useAppSelector((state) => state.patientBloodRequest)

  const change = (name: keyof PatientBloodRequestValues, value: string) => {
    dispatch(changeBloodRequestField({ name, value }))
  }

  // CHANGED: File stays in the page's ref (can't go in Redux), only the name goes to Redux
  const pickFile = (key: PatientBloodFileKey, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    filesRef.current[key] = file
    dispatch(setBloodFileName({ key, name: file ? file.name : "" }))
  }

  const next = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = validateBloodRequest(form, filesRef.current)
    if (hasErrors(found)) {
      dispatch(setBloodRequestFormErrors(found))
      return
    }
    dispatch(goToBloodProviderStep())
  }

  return (
    <form onSubmit={next} className={`${patientCardClass} flex flex-col gap-4`} noValidate>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-patient-navy">Request blood</h2>
        <span className="text-xs font-semibold text-patient-muted">Step 1 of 2</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <PatientFormField label="Patient name" required error={formErrors.patient}>
          <input value={form.patient} onChange={(e) => change("patient", e.target.value)} className={patientFieldClass} />
        </PatientFormField>

        <PatientFormField label="Hospital (where blood is needed)" required error={formErrors.hospitalName}>
          <input
            value={form.hospitalName}
            onChange={(e) => change("hospitalName", e.target.value)}
            placeholder="Example: Bankura Sammilani Hospital"
            className={patientFieldClass}
          />
        </PatientFormField>

        <PatientFormField label="Hospital city" required error={formErrors.hospitalCity}>
          <input value={form.hospitalCity} onChange={(e) => change("hospitalCity", e.target.value)} placeholder="City where blood is needed" className={patientFieldClass} />
        </PatientFormField>

        <PatientFormField label="Blood group" required error={formErrors.group}>
          <select value={form.group} onChange={(e) => change("group", e.target.value)} className={patientFieldClass}>
            <option value="">Choose a group</option>
            {bloodGroups.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </PatientFormField>

        <PatientFormField label="Component" required error={formErrors.component}>
          <select value={form.component} onChange={(e) => change("component", e.target.value)} className={patientFieldClass}>
            {Object.entries(bloodComponentLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </PatientFormField>

        <PatientFormField label="Units" required error={formErrors.units}>
          <input
            type="number"
            min={1}
            max={PATIENT_MAX_BLOOD_UNITS}
            value={form.units}
            onChange={(e) => change("units", e.target.value)}
            className={patientFieldClass}
          />
        </PatientFormField>

        <PatientFormField label="Needed by" required error={formErrors.requiredBy}>
          <input
            type="date"
            min={getPatientTodayIso()}
            value={form.requiredBy}
            onChange={(e) => change("requiredBy", e.target.value)}
            className={patientFieldClass}
          />
          {/* CHANGED: explain the reply deadline */}
          <span className="text-xs text-patient-muted">
            Providers must reply by this date (21 days at most), or you get a refund.
          </span>
        </PatientFormField>

        {/* CHANGED: new - prescription */}
        <PatientFormField
          label={`Prescription (PDF or image, max ${PATIENT_BLOOD_FILE_MAX_MB} MB)`}
          required
          error={formErrors.prescription}
        >
          <input type="file" accept={FILE_ACCEPT} onChange={(e) => pickFile("prescription", e)} className={fileInputClass} />
          {fileNames.prescription && <span className="text-xs text-patient-muted">Selected: {fileNames.prescription}</span>}
        </PatientFormField>

        {/* CHANGED: new - blood group test report */}
        <PatientFormField
          label={`Blood group test report (PDF or image, max ${PATIENT_BLOOD_FILE_MAX_MB} MB)`}
          required
          error={formErrors.testReport}
        >
          <input type="file" accept={FILE_ACCEPT} onChange={(e) => pickFile("testReport", e)} className={fileInputClass} />
          {fileNames.testReport && <span className="text-xs text-patient-muted">Selected: {fileNames.testReport}</span>}
        </PatientFormField>

        <PatientFormField label="Urgency">
          <select value={form.urgency} onChange={(e) => change("urgency", e.target.value)} className={patientFieldClass}>
            {Object.entries(urgencyStyles).map(([value, style]) => (
              <option key={value} value={value}>
                {style.label}
              </option>
            ))}
          </select>
        </PatientFormField>

        <PatientFormField label="Note for the provider" className="md:col-span-2">
          <textarea
            rows={2}
            maxLength={300}
            value={form.note}
            onChange={(e) => change("note", e.target.value)}
            placeholder="Example: surgery on Friday morning"
            className={patientFieldClass}
          />
        </PatientFormField>
      </div>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => dispatch(closeBloodRequestForm())} className={patientOutlineButtonClass}>
          Cancel
        </button>
        <button type="submit" className={patientPrimaryButtonClass}>
          Next: choose where to request
        </button>
      </div>
    </form>
  )
}

export default PatientBloodRequestForm
