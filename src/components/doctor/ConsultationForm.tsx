import { useForm } from "react-hook-form"
import { Link, useParams } from "react-router-dom"
import DoctorFormField from "./DoctorFormField"
import { doctorCardClass, doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { initialConsultationForm } from "../../constants/doctorConstants/doctorConsultations.constants"
import { doctorPath } from "../../services/helper/doctorHelper/doctorDashboard.helper"
import type { ConsultationFormProps } from "../../types/interface/doctorInterface/DoctorConsultations.interface"
import type { ConsultationFormValues } from "../../types/type/doctorType/DoctorConsultations.type"

const inputClass = `${doctorFieldClass} w-full disabled:bg-doctor-bg disabled:opacity-70`

// CHANGED: react-hook-form instead of useState; notes open only after "Start consultation"
const ConsultationForm = ({ appointment, isSaving, onStart, onComplete }: ConsultationFormProps) => {
  const { id = "" } = useParams()
  const started = appointment.status === "in-consultation"

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ConsultationFormValues>({ defaultValues: initialConsultationForm })

  return (
    <form onSubmit={handleSubmit(onComplete)} className={`${doctorCardClass} flex flex-col gap-4`}>
      <h2 className="text-lg font-bold text-doctor-navy">Consultation notes</h2>

      {!started && (
        <p className="rounded-md bg-doctor-bg-soft px-4 py-2 text-sm text-doctor-primary-dark">
          Start the consultation to write notes.
        </p>
      )}

      <fieldset disabled={!started || isSaving} className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <DoctorFormField label="Symptoms" required>
            <textarea
              {...register("symptoms", { required: "Symptoms are required" })}
              rows={3}
              placeholder="What the patient reports"
              className={inputClass}
            />
            {errors.symptoms && <span className="text-xs text-red-500">{errors.symptoms.message}</span>}
          </DoctorFormField>
          <DoctorFormField label="Observations">
            <textarea {...register("observations")} rows={3} placeholder="BP, temperature, findings" className={inputClass} />
          </DoctorFormField>
        </div>

        <DoctorFormField label="Clinical notes">
          <textarea {...register("notes")} rows={3} className={inputClass} />
        </DoctorFormField>

        <div className="grid gap-4 md:grid-cols-2">
          <DoctorFormField label="Diagnosis" required>
            <input {...register("diagnosis", { required: "Diagnosis is required" })} className={inputClass} />
            {errors.diagnosis && <span className="text-xs text-red-500">{errors.diagnosis.message}</span>}
          </DoctorFormField>
          <DoctorFormField label="Tests advised">
            <input {...register("testsAdvised")} placeholder="Separate with commas, e.g. CBC, ECG" className={inputClass} />
          </DoctorFormField>
        </div>

        <DoctorFormField label="Follow-up date" className="md:w-1/2">
          <input type="date" {...register("followUpDate")} min={appointment.date} className={inputClass} />
        </DoctorFormField>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <Link
          to={`${doctorPath("prescriptions", id)}?patient=${appointment.patientId}`}
          className="rounded-md border border-doctor-primary px-5 py-2.5 text-sm font-semibold text-doctor-primary-dark no-underline hover:bg-doctor-bg-soft"
        >
          Write prescription
        </Link>

        {started ? (
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-doctor-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-doctor-primary-dark disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Complete consultation"}
          </button>
        ) : (
          <button
            type="button"
            onClick={onStart}
            disabled={isSaving}
            className="rounded-md bg-doctor-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-doctor-primary-dark disabled:opacity-60"
          >
            {isSaving ? "Starting..." : "Start consultation"}
          </button>
        )}
      </div>
    </form>
  )
}

export default ConsultationForm