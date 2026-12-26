import { useEffect } from "react"
import { Link, useOutletContext } from "react-router-dom"
import { CalendarClock, IndianRupee, MapPin, Plus } from "lucide-react"
import PatientBookingForm from "../../components/patient/PatientBookingForm"
import PatientCancelDialog from "../../components/patient/PatientCancelDialog"
import PatientStatusBadge from "../../components/patient/PatientStatusBadge"
import {
  patientCardClass,
  patientDangerButtonClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import {
  patientAppointmentStatusStyles,
  patientAppointmentTabs,
  patientPaymentStatusStyles, // CHANGED
} from "../../constants/patientConstants/patientCare.constants"
import { formatPatientDate, patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { formatPatientFee } from "../../services/helper/patientHelper/patientDoctor.helper"
import { canChangeAppointment, getAppointmentTab, sortAppointments } from "../../services/helper/patientHelper/patientCare.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  cancelAppointmentThunk,
  closeCancel,
  closeReschedule,
  getMyAppointmentsThunk,
  openCancel,
  openReschedule,
  rescheduleAppointmentThunk,
  setAppointmentTab,
} from "../../store/slice/patientAppointment.slice"
import { getPatientDoctorSlotsThunk } from "../../store/slice/patientDoctor.slice"
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"
import type { PatientAppointmentTab } from "../../types/type/patientType/PatientCare.type"

// CHANGED: API + Redux (no useState, no mock list). New bookings start from Find Doctors.
const Appointments = () => {
  const { patient } = useOutletContext<PatientOutletContext>() // only for the Find Doctors link
  const dispatch = useAppDispatch()
  const { appointments, isLoading, error, message, tab, rescheduleId, rescheduleForm, cancelId, cancelReason } =
    useAppSelector((state) => state.patientAppointment)

  // fresh list every time the section opens (doctor may have confirmed / cancelled)
  useEffect(() => {
    dispatch(getMyAppointmentsThunk())
  }, [dispatch])

  // Upcoming: earliest first; past and cancelled: latest first
  const sorted = sortAppointments(appointments.filter((appointment) => getAppointmentTab(appointment) === tab))
  const shownAppointments = tab === "upcoming" ? sorted : [...sorted].reverse()
  const editing = appointments.find((appointment) => appointment.id === rescheduleId)
  const cancelling = appointments.find((appointment) => appointment.id === cancelId)
  const countTab = (value: PatientAppointmentTab) =>
    appointments.filter((appointment) => getAppointmentTab(appointment) === value).length

  const saveReschedule = async () => {
    if (!editing) return
    const result = await dispatch(rescheduleAppointmentThunk({ id: editing.id, values: rescheduleForm }))
    // failed (e.g. slot just taken) -> show fresh slots, form stays open
    if (rescheduleAppointmentThunk.rejected.match(result) && editing.doctor) {
      dispatch(
        getPatientDoctorSlotsThunk({
          doctorId: editing.doctor.id,
          chamberId: rescheduleForm.chamberId,
          date: rescheduleForm.date,
        }),
      )
    }
  }

  const confirmCancel = () => {
    if (cancelling) dispatch(cancelAppointmentThunk({ id: cancelling.id, cancelReason: cancelReason.trim() }))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-patient-navy md:text-3xl">My Appointments</h1>
          <p className="text-sm text-patient-muted">See, reschedule or cancel your doctor visits.</p>
        </div>
        {/* CHANGED: booking needs a doctor first -> Find Doctors */}
        <Link to={patientPath("findDoctors", patient.id)} className={patientPrimaryButtonClass}>
          <Plus size={16} /> Book appointment
        </Link>
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}
      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}

      {editing && (
        <PatientBookingForm
          key={editing.id}
          appointment={editing}
          onSave={saveReschedule}
          onCancel={() => dispatch(closeReschedule())}
        />
      )}

      <div className="flex flex-wrap gap-2">
        {patientAppointmentTabs.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => dispatch(setAppointmentTab(option.value))}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              tab === option.value
                ? "bg-patient-primary text-white"
                : "border border-patient-border bg-white text-patient-navy hover:bg-patient-bg"
            }`}
          >
            {option.label} ({countTab(option.value)})
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>Loading appointments...</p>
      ) : shownAppointments.length === 0 ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>No appointments here.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shownAppointments.map((appointment) => (
            <article key={appointment.id} className={`${patientCardClass} flex flex-col gap-3`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-patient-navy">{appointment.doctor ? appointment.doctor.name : "Doctor removed"}</p>
                  <p className="text-sm text-patient-muted">{appointment.doctor ? appointment.doctor.specialisation : ""}</p>
                </div>
                {/* CHANGED: status + Paid / Refunded badge */}
                <div className="flex flex-col items-end gap-1">
                  <PatientStatusBadge style={patientAppointmentStatusStyles[appointment.status]} />
                  {(appointment.paymentStatus === "paid" || appointment.paymentStatus === "refunded") && (
                    <PatientStatusBadge style={patientPaymentStatusStyles[appointment.paymentStatus]} />
                  )}
                </div>
              </div>

              <p className="flex items-center gap-2 text-sm text-patient-navy">
                <CalendarClock size={16} className="text-patient-primary" />
                {formatPatientDate(appointment.date)} at {appointment.time}
              </p>
              <p className="flex items-center gap-2 text-sm text-patient-navy">
                <MapPin size={16} className="text-patient-primary" />
                {appointment.chamber
                  ? `${appointment.chamber.name}${appointment.chamber.address ? `, ${appointment.chamber.address}` : ""}`
                  : "Chamber removed"}
                {appointment.chamber?.room && ` · Room ${appointment.chamber.room}`}
              </p>
              <p className="flex items-center gap-2 text-sm text-patient-navy">
                <IndianRupee size={16} className="text-patient-primary" />
                {formatPatientFee(appointment.fee)}
              </p>
              {appointment.reason && <p className="text-sm text-patient-muted">Reason: {appointment.reason}</p>}

              {/* CHANGED: "system" = doctor did not confirm in time */}
              {appointment.status === "cancelled" && (
                <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
                  {appointment.cancelledBy === "system"
                    ? "Cancelled automatically"
                    : `Cancelled by ${appointment.cancelledBy === "doctor" ? "the doctor" : "you"}`}
                  {appointment.cancelReason && `: ${appointment.cancelReason}`}
                </p>
              )}

              {canChangeAppointment(appointment) && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => dispatch(openReschedule(appointment))}
                    className={patientOutlineButtonClass}
                  >
                    Reschedule
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch(openCancel(appointment.id))}
                    className={patientDangerButtonClass}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {cancelling && (
        <PatientCancelDialog appointment={cancelling} onConfirm={confirmCancel} onClose={() => dispatch(closeCancel())} />
      )}
    </div>
  )
}

export default Appointments
