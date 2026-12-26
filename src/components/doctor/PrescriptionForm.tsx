import { useFieldArray, useForm } from "react-hook-form"
import { Plus, X } from "lucide-react"
import DoctorFormField from "./DoctorFormField"
import MedicineRow from "./MedicineRow"
import { doctorCardClass, doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { emptyMedicine } from "../../constants/doctorConstants/doctorPrescriptions.constants"
import { formatIsoDate } from "../../services/helper/doctorHelper/doctorDashboard.helper"
import type { PrescriptionFormProps } from "../../types/interface/doctorInterface/DoctorPrescriptions.interface"
import type { PrescriptionFormValues } from "../../types/type/doctorType/DoctorPrescriptions.type"

const inputClass = `${doctorFieldClass} w-full`

// CHANGED: react-hook-form + useFieldArray instead of useState; pick a completed visit, not a mock patient
// CHANGED: + prescription
const PrescriptionForm = ({ visits, initialAppointmentId, prescription, isSaving, onSave, onCancel }: PrescriptionFormProps) => {
  const preset = visits.find((visit) => visit.id === initialAppointmentId)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PrescriptionFormValues>({
    // CHANGED: edit -> old values, new -> same as before
    defaultValues: prescription
      ? {
          appointmentId: prescription.appointmentId ?? "",
          diagnosis: prescription.diagnosis,
          // only the 4 fields the backend accepts
          medicines: prescription.medicines.map(({ name, dose, timing, days }) => ({ name, dose, timing, days })),
          advice: prescription.advice,
          followUpDate: prescription.followUpDate,
        }
      : {
          appointmentId: preset ? preset.id : "",
          diagnosis: preset ? preset.diagnosis : "",
          medicines: [{ ...emptyMedicine }],
          advice: "",
          followUpDate: preset ? preset.followUpDate : "",
        },
  })

  const { fields, append, remove } = useFieldArray({ control, name: "medicines" })

  const chosen = visits.find((visit) => visit.id === watch("appointmentId"))
  const visitDate = prescription ? prescription.visitDate : chosen?.date // CHANGED: earliest follow-up date

  return (
    <form onSubmit={handleSubmit(onSave)} className={`${doctorCardClass} flex flex-col gap-4`}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-doctor-navy">{prescription ? "Edit prescription" : "New prescription"}</h2> {/* CHANGED */}
        <button type="button" onClick={onCancel} aria-label="Close form" className="rounded-full p-1 text-doctor-muted hover:bg-doctor-bg">
          <X size={20} />
        </button>
      </div>

      {/* CHANGED: edit must open even when no visit is pending */}
      {!prescription && visits.length === 0 ? (
        <p className="text-sm text-doctor-muted">No completed visit is waiting for a prescription.</p>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <DoctorFormField label="Visit" required>
              {/* CHANGED: the visit can't change while editing, so show it as text */}
              {prescription ? (
                <p className="py-2 text-sm font-semibold text-doctor-navy">
                  {prescription.patient?.name || "Patient"} · {prescription.visitDate ? formatIsoDate(prescription.visitDate) : ""}{" "}
                  {prescription.visitTime}
                </p>
              ) : (
                <select
                  {...register("appointmentId", {
                    required: "Pick a visit",
                    // CHANGED: picking a visit fills diagnosis + follow-up from the consultation notes
                    onChange: (event) => {
                      const visit = visits.find((item) => item.id === event.target.value)
                      setValue("diagnosis", visit ? visit.diagnosis : "")
                      setValue("followUpDate", visit ? visit.followUpDate : "")
                    },
                  })}
                  className={inputClass}
                >
                  <option value="">Select visit</option>
                  {visits.map((visit) => (
                    <option key={visit.id} value={visit.id}>
                      {visit.patientName} · {formatIsoDate(visit.date)} {visit.time} · {visit.chamberName}
                    </option>
                  ))}
                </select>
              )}
              {errors.appointmentId && <span className="text-xs text-red-500">{errors.appointmentId.message}</span>}
            </DoctorFormField>

            <DoctorFormField label="Diagnosis" required>
              <input {...register("diagnosis", { required: "Diagnosis is required" })} className={inputClass} />
              {errors.diagnosis && <span className="text-xs text-red-500">{errors.diagnosis.message}</span>}
            </DoctorFormField>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-sm font-bold text-doctor-navy">Medicines</p>
            {fields.map((field, index) => (
              <MedicineRow
                key={field.id}
                index={index}
                canRemove={fields.length > 1}
                register={register}
                onRemove={remove}
              />
            ))}
            <button
              type="button"
              onClick={() => append({ ...emptyMedicine })}
              className="flex w-fit items-center gap-2 rounded-md border border-doctor-primary px-4 py-2 text-sm font-semibold text-doctor-primary-dark hover:bg-doctor-bg-soft"
            >
              <Plus size={16} /> Add medicine
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <DoctorFormField label="General advice">
              <textarea {...register("advice")} rows={3} placeholder="Diet, rest, when to come back" className={inputClass} />
            </DoctorFormField>
            <DoctorFormField label="Follow-up date">
              <input type="date" {...register("followUpDate")} min={visitDate} className={inputClass} /> {/* CHANGED: min */}
            </DoctorFormField>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-md bg-doctor-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-doctor-primary-dark disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save prescription"}
            </button>
            <button type="button" onClick={onCancel} className="rounded-md border border-doctor-border px-5 py-2.5 text-sm font-semibold text-doctor-navy hover:bg-doctor-bg">
              Cancel
            </button>
          </div>
        </>
      )}
    </form>
  )
}

export default PrescriptionForm