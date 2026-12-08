import { useEffect, type FormEvent } from "react"
import PatientFormField from "./PatientFormField"
import {
  patientCardClass,
  patientFieldClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { patientSlotStatusClass } from "../../constants/patientConstants/patientDoctor.constants"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { formatPatientFee, getPatientTodayIso } from "../../services/helper/patientHelper/patientDoctor.helper"
import { validateReschedule } from "../../services/helper/patientHelper/patientCare.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  clearPatientSelectedDoctor,
  getPatientDoctorByIdThunk,
  getPatientDoctorSlotsThunk,
} from "../../store/slice/patientDoctor.slice"
import { setRescheduleError, setRescheduleField } from "../../store/slice/patientAppointment.slice"
import type { PatientBookingFormProps } from "../../types/interface/patientInterface/PatientDashboard.interface"

// CHANGED: reschedule only (new bookings start from Find Doctors). No useState, no mock doctors / slots:
// chambers come from the doctor API, slots from the real slot API, form values from Redux
const PatientBookingForm = ({ appointment, onSave, onCancel }: PatientBookingFormProps) => {
  const dispatch = useAppDispatch()
  const { rescheduleForm, rescheduleError, isActionLoading } = useAppSelector((state) => state.patientAppointment)
  const { selectedDoctor, isDoctorLoading, doctorError, slotPreview, isSlotsLoading, slotsError } = useAppSelector(
    (state) => state.patientDoctor,
  )

  const doctorId = appointment.doctor ? appointment.doctor.id : ""
  const chambers = selectedDoctor ? selectedDoctor.chambers : []
  const pickedChamber = chambers.find((chamber) => chamber.id === rescheduleForm.chamberId)

  // load this doctor's chambers; clear them when the form closes
  useEffect(() => {
    if (doctorId) dispatch(getPatientDoctorByIdThunk(doctorId))
    return () => {
      dispatch(clearPatientSelectedDoctor())
    }
  }, [dispatch, doctorId])

  // chamber or date changed -> load slots
  useEffect(() => {
    if (doctorId && rescheduleForm.chamberId && rescheduleForm.date) {
      dispatch(getPatientDoctorSlotsThunk({ doctorId, chamberId: rescheduleForm.chamberId, date: rescheduleForm.date }))
    }
  }, [dispatch, doctorId, rescheduleForm.chamberId, rescheduleForm.date])

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const problem = validateReschedule(rescheduleForm)
    if (problem) {
      dispatch(setRescheduleError(problem))
      return
    }
    onSave()
  }

  return (
    <form onSubmit={submit} className={`${patientCardClass} flex flex-col gap-4`} noValidate>
      <div>
        <h2 className="text-lg font-bold text-patient-navy">
          Reschedule with {appointment.doctor ? appointment.doctor.name : "doctor"}
        </h2>
        <p className="text-sm text-patient-muted">
          Now: {formatPatientDate(appointment.date)} at {appointment.time}
          {appointment.chamber && ` · ${appointment.chamber.name}`}
        </p>
      </div>

      {isDoctorLoading && <p className="text-sm text-patient-muted">Loading chambers...</p>}
      {doctorError && <p className="text-sm text-red-600">{doctorError}</p>}

      {selectedDoctor && (
        <div className="grid gap-4 md:grid-cols-2">
          <PatientFormField label="Chamber" required>
            <select
              value={rescheduleForm.chamberId}
              onChange={(e) => dispatch(setRescheduleField({ name: "chamberId", value: e.target.value }))}
              className={patientFieldClass}
            >
              <option value="">Choose a chamber</option>
              {chambers.map((chamber) => (
                <option key={chamber.id} value={chamber.id}>
                  {chamber.name}
                  {chamber.city && `, ${chamber.city}`}
                </option>
              ))}
            </select>
          </PatientFormField>

          <PatientFormField label="Date" required>
            <input
              type="date"
              min={getPatientTodayIso()}
              value={rescheduleForm.date}
              onChange={(e) => dispatch(setRescheduleField({ name: "date", value: e.target.value }))}
              className={patientFieldClass}
            />
          </PatientFormField>

          {pickedChamber && (
            <p className="rounded-md bg-patient-bg px-3 py-2 text-sm text-patient-navy md:col-span-2">
              {pickedChamber.address}
              {pickedChamber.room && ` · Room ${pickedChamber.room}`} · Fee {formatPatientFee(pickedChamber.fee)}
            </p>
          )}
        </div>
      )}

      {/* slots */}
      {isSlotsLoading && <p className="text-sm text-patient-muted">Loading slots...</p>}
      {slotsError && <p className="text-sm text-red-600">{slotsError}</p>}

      {!isSlotsLoading && slotPreview && rescheduleForm.chamberId && (
        <div className="flex flex-col gap-3">
          <div className={`rounded-md border px-3 py-2 text-sm ${patientSlotStatusClass[slotPreview.status]}`}>
            {slotPreview.label}
            {slotPreview.hours && ` · ${slotPreview.hours}`}
          </div>

          {slotPreview.status === "open" && (
            <div className="flex flex-wrap gap-2">
              {slotPreview.slots.map((slot) => (
                <button
                  key={slot.time}
                  type="button"
                  disabled={slot.booked}
                  onClick={() => dispatch(setRescheduleField({ name: "time", value: slot.time }))}
                  className={`rounded-md border px-3 py-2 text-sm ${
                    slot.booked
                      ? "border-gray-200 bg-gray-100 text-gray-400 line-through"
                      : rescheduleForm.time === slot.time
                        ? "border-patient-primary bg-patient-primary text-white"
                        : "border-patient-border bg-white text-patient-navy hover:bg-patient-bg"
                  }`}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {rescheduleError && <p className="text-sm font-semibold text-red-600">{rescheduleError}</p>}

      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className={patientOutlineButtonClass}>
          Close
        </button>
        <button type="submit" disabled={isActionLoading} className={patientPrimaryButtonClass}>
          {isActionLoading ? "Saving..." : "Save new time"}
        </button>
      </div>
    </form>
  )
}

export default PatientBookingForm
