import { useRef, type ChangeEvent, type FormEvent } from "react"
import PatientFormField from "./PatientFormField"
import {
  patientCardClass,
  patientFieldClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { patientRecordTypeLabels } from "../../constants/patientConstants/patientCare.constants"
import { hasErrors } from "../../services/helper/patientHelper/patientDashboard.helper"
import { toRecordFormData, validateRecord } from "../../services/helper/patientHelper/patientCare.helper"
import { getPatientTodayIso } from "../../services/helper/patientHelper/patientDoctor.helper" // CHANGED: real today
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  changeRecordField,
  closeRecordForm,
  setRecordFileName,
  setRecordFormErrors,
  updateRecordThunk,
  uploadRecordThunk,
} from "../../store/slice/patientMedicalRecord.slice"
import type { PatientRecordValues } from "../../types/type/patientType/PatientCare.type"

// CHANGED: add + edit in one form, values in Redux (no useState, no props)
const PatientRecordForm = () => {
  const dispatch = useAppDispatch()
  const { formMode, editId, form, formErrors, fileName, isSaving, saveError, records } = useAppSelector(
    (state) => state.patientMedicalRecord,
  )

  // CHANGED: File can't go in Redux -> kept here until submit
  const fileRef = useRef<File | null>(null)

  const isEdit = formMode === "edit"
  const editing = records.find((record) => record.id === editId)

  const change = (name: keyof PatientRecordValues, value: string) => {
    dispatch(changeRecordField({ name, value }))
  }

  const pickFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    fileRef.current = file
    dispatch(setRecordFileName(file ? file.name : ""))
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = validateRecord(form, fileRef.current, formMode)
    if (hasErrors(found)) {
      dispatch(setRecordFormErrors(found))
      return
    }

    const formData = toRecordFormData(form, fileRef.current)
    if (isEdit) {
      dispatch(updateRecordThunk({ id: editId, formData }))
    } else {
      dispatch(uploadRecordThunk(formData))
    }
  }

  return (
    <form onSubmit={submit} className={`${patientCardClass} flex flex-col gap-4`} noValidate>
      <h2 className="text-lg font-bold text-patient-navy">{isEdit ? "Edit record" : "Upload a report"}</h2>

      {saveError && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{saveError}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        <PatientFormField label="Title" required error={formErrors.title}>
          <input
            value={form.title}
            maxLength={100}
            onChange={(e) => change("title", e.target.value)}
            placeholder="Example: Blood sugar test"
            className={patientFieldClass}
          />
        </PatientFormField>

        <PatientFormField label="Type" required error={formErrors.recordType}>
          <select value={form.recordType} onChange={(e) => change("recordType", e.target.value)} className={patientFieldClass}>
            <option value="">Choose a type</option>
            {Object.entries(patientRecordTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </PatientFormField>

        <PatientFormField label="Report date" required error={formErrors.recordDate}>
          <input
            type="date"
            max={getPatientTodayIso()}
            value={form.recordDate}
            onChange={(e) => change("recordDate", e.target.value)}
            className={patientFieldClass}
          />
        </PatientFormField>

        {/* CHANGED: required on add, optional on edit */}
        <PatientFormField label="File (PDF or image, max 5 MB)" required={!isEdit} error={formErrors.file}>
          <input
            type="file"
            accept=".pdf,image/jpeg,image/png,image/webp"
            onChange={pickFile}
            className={`${patientFieldClass} file:mr-3 file:rounded file:border-0 file:bg-patient-bg-soft file:px-3 file:py-1 file:text-patient-primary-dark`}
          />
          {isEdit && !fileName && editing && (
            <span className="text-xs text-patient-muted">
              Current: {editing.file.fileName} (leave empty to keep it)
            </span>
          )}
        </PatientFormField>

        <PatientFormField label="Doctor name">
          <input
            value={form.doctorName}
            maxLength={100}
            onChange={(e) => change("doctorName", e.target.value)}
            placeholder="Example: Dr. A. Roy"
            className={patientFieldClass}
          />
        </PatientFormField>

        <PatientFormField label="Hospital / lab">
          <input
            value={form.hospitalName}
            maxLength={150}
            onChange={(e) => change("hospitalName", e.target.value)}
            placeholder="Example: City Diagnostics"
            className={patientFieldClass}
          />
        </PatientFormField>
      </div>

      <PatientFormField label="Notes">
        <textarea
          rows={3}
          maxLength={500}
          value={form.notes}
          onChange={(e) => change("notes", e.target.value)}
          placeholder="Example: Fasting sample"
          className={patientFieldClass}
        />
      </PatientFormField>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => dispatch(closeRecordForm())} className={patientOutlineButtonClass}>
          Cancel
        </button>
        <button type="submit" disabled={isSaving} className={patientPrimaryButtonClass}>
          {isSaving ? "Saving..." : isEdit ? "Save changes" : "Upload"}
        </button>
      </div>
    </form>
  )
}

export default PatientRecordForm
