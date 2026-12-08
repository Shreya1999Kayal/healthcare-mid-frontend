import { emergencyStatusStyles } from "../../constants/hospitalConstants/hospitalEmergency.constants"
import { formatEmergencyTime } from "../../services/helper/hospitalHelper/hospitalEmergency.helper"
import type { EmergencyTimelineProps } from "../../types/interface/hospitalInterface/HospitalEmergency.interface"

// CHANGED: Registered -> Arrived -> In treatment -> Admitted / Discharged / Moved
const EmergencyTimeline = ({ timeline }: EmergencyTimelineProps) => {
  if (timeline.length === 0) {
    return <p className="text-sm text-hospital-muted">No steps yet.</p>
  }

  return (
    <ol className="flex flex-col gap-4">
      {timeline.map((line, index) => (
        <li key={`${line.status}-${index}`} className="flex gap-3">
          <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full bg-hospital-primary" />
          <div>
            <p className="text-sm font-semibold text-hospital-navy">
              {/* first line is always "Registered" */}
              {index === 0 ? "Registered" : emergencyStatusStyles[line.status].label}
              <span className="ml-2 text-xs font-normal text-hospital-muted">{formatEmergencyTime(line.at)}</span>
            </p>
            {line.note && <p className="text-sm text-hospital-muted">{line.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}

export default EmergencyTimeline
