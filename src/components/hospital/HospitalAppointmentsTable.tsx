import { hospitalAppointmentStatusStyles, hospitalCardClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { hospitalPaymentStyles } from "../../constants/hospitalConstants/hospitalAppointment.constants"
import { formatIsoDate } from "../../services/helper/hospitalHelper/hospitalDashboard.helper"
import type { HospitalAppointmentsTableProps } from "../../types/interface/hospitalInterface/HospitalAppointment.interface"

// CHANGED: new file - read-only, no action buttons (status is changed by the doctor)
const HospitalAppointmentsTable = ({ appointments }: HospitalAppointmentsTableProps) => {
  return (
    <section className={hospitalCardClass}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-230 text-left text-sm">
          <thead>
            <tr className="border-b border-hospital-border text-xs uppercase tracking-wide text-hospital-muted">
              <th className="py-2 font-medium">Date and time</th>
              <th className="py-2 font-medium">Patient</th>
              <th className="py-2 font-medium">Doctor</th>
              <th className="py-2 font-medium">Room</th>
              <th className="py-2 font-medium">Reason</th>
              <th className="py-2 font-medium">Fee</th>
              <th className="py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((item) => {
              const style = hospitalAppointmentStatusStyles[item.status]
              const payment = hospitalPaymentStyles[item.paymentStatus]

              return (
                <tr key={item.id} className="border-b border-hospital-border/60 align-top last:border-0">
                  <td className="py-3">
                    <p className="font-semibold text-hospital-navy">{item.time}</p>
                    <p className="text-xs text-hospital-muted">{formatIsoDate(item.date)}</p>
                  </td>
                  <td className="py-3">
                    <p className="font-semibold text-hospital-navy">{item.patient?.name ?? "—"}</p>
                    <p className="text-xs text-hospital-muted">{item.patient?.email ?? ""}</p>
                  </td>
                  <td className="py-3">
                    <p className="font-semibold text-hospital-navy">{item.doctor?.name ?? "—"}</p>
                    <p className="text-xs text-hospital-muted">{item.doctor?.specialisation ?? ""}</p>
                  </td>
                  <td className="py-3 text-hospital-navy">{item.chamber?.room || "—"}</td>
                  <td className="py-3 text-hospital-navy">{item.reason || "—"}</td>
                  <td className="py-3">
                    <p className="text-hospital-navy">₹{item.fee}</p>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${payment.className}`}>{payment.label}</span>
                  </td>
                  <td className="py-3">
                    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${style.className}`}>{style.label}</span>
                    {item.status === "cancelled" && item.cancelReason && (
                      <p className="mt-1 text-xs text-hospital-muted">{item.cancelReason}</p>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default HospitalAppointmentsTable
