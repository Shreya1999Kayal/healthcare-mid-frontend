import { formatPatientDate, formatPatientTime } from "../../services/helper/patientHelper/patientDashboard.helper"
import type { PatientChamberTimingsData } from "../../types/type/patientType/PatientDoctor.type"

// CHANGED: new file, weekly hours + special days + leaves of the picked chamber
const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

const PatientChamberTimings = ({ timings }: { timings: PatientChamberTimingsData }) => {
  const { weekly, specialDays, leaves } = timings

  return (
    <div className="flex flex-col gap-4 rounded-md border border-patient-border p-4 text-sm">
      {/* weekly timing */}
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold text-patient-navy">Weekly timing</h3>
        {weekly ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {weekDays.map((day) => {
              const isOpen = weekly.days.includes(day)
              return (
                <div
                  key={day}
                  className={`rounded-md border px-3 py-2 ${
                    isOpen
                      ? "border-patient-border bg-patient-bg text-patient-navy"
                      : "border-gray-200 bg-gray-50 text-gray-500"
                  }`}
                >
                  <p className="font-semibold">{day}</p>
                  <p className="text-xs">
                    {isOpen ? `${formatPatientTime(weekly.start)} - ${formatPatientTime(weekly.end)}` : "Closed"}
                  </p>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-patient-muted">Weekly timing not set yet.</p>
        )}
      </div>

      {/* special days */}
      {specialDays.length > 0 && (
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold text-patient-navy">Special days</h3>
          {specialDays.map((item) => (
            <p key={item.id} className="text-patient-muted">
              {formatPatientDate(item.date)} · {formatPatientTime(item.start)} - {formatPatientTime(item.end)} · {item.note}
            </p>
          ))}
        </div>
      )}

      {/* leaves */}
      {leaves.length > 0 && (
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold text-red-600">Not available</h3>
          {leaves.map((item) => (
            <p key={item.id} className="text-red-600">
              {formatPatientDate(item.from)}
              {item.to !== item.from && ` to ${formatPatientDate(item.to)}`}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}

export default PatientChamberTimings
