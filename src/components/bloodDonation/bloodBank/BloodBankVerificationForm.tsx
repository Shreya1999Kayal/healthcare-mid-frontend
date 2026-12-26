import { useEffect, useState } from "react" // CHANGED: + useEffect
import type { ChangeEvent, FormEvent } from "react"
import BloodBankFieldInput from "./BloodBankFieldInput"
import BloodBankFileField from "./BloodBankFileField"
import type { BloodBankVerificationFormProps } from "../../../types/interface/blood/bloodBankInterface/BloodBankVerification.interface"
import type { BloodBankDocumentKey, BloodBankDocuments, BloodBankField, BloodBankFieldName, BloodBankVerificationErrors, BloodBankVerificationValues } from "../../../types/type/blood/bloodBankType/BloodBankVerification.type"
import { formatIsoDate } from "../../../services/helper/blood/bloodBankHelper/bloodBankDashboard.helper"
import { bloodBankCardClass, outlineButtonClass, primaryButtonClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { validateBloodBankVerification, getVerificationConfig, withHospitalOptions } from "../../../services/helper/blood/bloodBankHelper/bloodBankVerification.helper" // CHANGED: added getVerificationConfig
import { bankContactFields } from "../../../constants/blood/bloodBankConstants/bloodBankVerification.constants" // CHANGED: bankFields and bloodBankDocuments removed (they come from the helper now)
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux" // CHANGED
import { getBloodBankHospitalsThunk } from "../../../store/slice/bloodBank.slice" // CHANGED




const BloodBankVerificationForm = ({ verification, role, onSubmit, onCancel }: BloodBankVerificationFormProps) => { // CHANGED: role added
  const config = getVerificationConfig(role) // CHANGED: camp or bank labels

  // CHANGED: real hospitals for the "Linked hospital" select
  const dispatch = useAppDispatch()
  const { hospitalOptions } = useAppSelector((state) => state.bloodBank)
  useEffect(() => {
    dispatch(getBloodBankHospitalsThunk())
  }, [dispatch])

  // Starts from the saved data, so a rejected blood bank sees the old answers
  const [form, setForm] = useState<BloodBankVerificationValues>(verification.details)
  const [documents, setDocuments] = useState<BloodBankDocuments>(verification.documents)
  const [errors, setErrors] = useState<BloodBankVerificationErrors>({})

  const hasErrors = Object.values(errors).some(Boolean)

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const name = e.target.name as BloodBankFieldName
    setForm((prev) => ({ ...prev, [name]: e.target.value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  // CHANGED: keeps the real File (sent on submit); PDF only, max 4 MB (same as backend)
  const pickFile = (key: BloodBankDocumentKey, file: File) => {
    if (file.type !== "application/pdf") {
      setErrors((prev) => ({ ...prev, [key]: "Only PDF files are allowed" }))
      return
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, [key]: "File must be 4 MB or less" }))
      return
    }
    setDocuments((prev) => ({ ...prev, [key]: { fileName: file.name, uploadedOn: formatIsoDate(new Date().toISOString().slice(0, 10)), file } }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = validateBloodBankVerification(form, documents, role) // CHANGED: role passed
    setErrors(found)
    if (Object.keys(found).length > 0) return
    onSubmit(form, documents)
  }

  const renderField = (field: BloodBankField<BloodBankFieldName>) => (
    <BloodBankFieldInput
      key={field.name}
      field={withHospitalOptions(field, hospitalOptions, verification.details.linkedHospital)} // CHANGED
      value={form[field.name]}
      error={errors[field.name]}
      onChange={handleChange}
    />
  )

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <section className={`${bloodBankCardClass} grid gap-4 md:grid-cols-2`}>
        <div className="md:col-span-2">
          <h2 className="text-lg font-bold text-blood-navy">{config.text.heading}</h2> {/* CHANGED */}
          <p className="text-sm text-blood-muted">{config.text.subtitle}</p> {/* CHANGED */}
        </div>
        {config.fields.map(renderField)} {/* CHANGED: was bankFields */}
      </section>

      <section className={`${bloodBankCardClass} grid gap-4 md:grid-cols-2`}>
        <h2 className="text-lg font-bold text-blood-navy md:col-span-2">Contact and address</h2>
        {bankContactFields.map(renderField)}
      </section>

      <section className={`${bloodBankCardClass} flex flex-col gap-4`}>
        <div>
          <h2 className="text-lg font-bold text-blood-navy">Documents</h2>
          <p className="text-sm text-blood-muted">PDF or image. Upload a clear scan of the full page.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {config.documents.map((config2) => ( /* CHANGED: was bloodBankDocuments */
            <BloodBankFileField key={config2.key} config={config2} file={documents[config2.key]} error={errors[config2.key]} onPick={pickFile} />
          ))}
        </div>
      </section>

      {hasErrors && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600" role="alert">
          Fix the fields marked in red and submit again.
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" className={primaryButtonClass}>
          {verification.status === "rejected" ? "Resubmit for verification" : "Submit for verification"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={outlineButtonClass}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default BloodBankVerificationForm