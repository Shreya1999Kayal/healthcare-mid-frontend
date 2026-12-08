import StatusBadge from "./StatusBadge"
import { actionToneClass } from "../../constants/doctorConstants/doctorAppointments.constants"
import { getAppointmentActions } from "../../services/helper/doctorHelper/doctorAppointments.helper"
import type { AppointmentsTableProps } from "../../types/interface/doctorInterface/DoctorAppointments.interface"

const columns = ["Patient", "Chamber", "Date", "Time", "Fee", "Status", "Actions"]

const AppointmentsTable = ({ appointments, updatingId, onStatusChange }: AppointmentsTableProps) => {
  return (
    <div className="overflow-x-auto rounded-2xl border border-doctor-border bg-white shadow-sm shadow-doctor-navy/10">
      <table className="w-full min-w-[56rem] text-left text-sm">
        <thead className="bg-doctor-bg-soft text-doctor-navy">
          <tr>
            {columns.map((column) => (
              <th key={column} className="px-4 py-3 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {appointments.map((appointment) => {
            const actions = getAppointmentActions(appointment)
            const isUpdating = updatingId === appointment.id

            return (
              <tr key={appointment.id} className="border-t border-doctor-border">
                <td className="px-4 py-3">
                  <p className="font-semibold text-doctor-navy">{appointment.patient?.name ?? "Patient"}</p>
                  <p className="text-xs text-doctor-muted">
                    {appointment.patient?.email ?? ""} · {appointment.reason}
                  </p>
                </td>
                <td className="px-4 py-3 text-doctor-muted">{appointment.chamber?.name ?? "—"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-doctor-muted">{appointment.date}</td>
                <td className="whitespace-nowrap px-4 py-3 text-doctor-muted">{appointment.time}</td>
                <td className="whitespace-nowrap px-4 py-3 text-doctor-muted">
                  ₹{appointment.fee} · {appointment.paymentStatus}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={appointment.status} />
                </td>
                <td className="px-4 py-3">
                  {actions.length === 0 ? (
                    <span className="text-doctor-muted">—</span>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {actions.map((action) => (
                        <button
                          key={action.label}
                          type="button"
                          disabled={isUpdating}
                          onClick={() => onStatusChange(appointment.id, action.next)}
                          className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${actionToneClass[action.tone]}`}
                        >
                          {isUpdating ? "Saving..." : action.label}
                        </button>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default AppointmentsTable