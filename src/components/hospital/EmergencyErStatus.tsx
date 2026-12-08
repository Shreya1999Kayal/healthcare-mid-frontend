import { Siren } from "lucide-react"
import { hospitalCardClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import type { EmergencyErStatusProps } from "../../types/interface/hospitalInterface/HospitalEmergency.interface"

// CHANGED: one Accepting / Diverting switch per active branch (was one switch for the whole hospital)
const EmergencyErStatus = ({ branches, onToggle }: EmergencyErStatusProps) => {
  if (branches.length === 0) {
    return (
      <p className={`${hospitalCardClass} text-sm text-hospital-muted`}>
        No active branch yet. Turn on a branch in Branches first.
      </p>
    )
  }

  return (
    <section className={`${hospitalCardClass} flex flex-col gap-3`}>
      <h2 className="text-lg font-bold text-hospital-navy">ER status by branch</h2>

      {branches.map((branch) => {
        const accepting = branch.erAccepting !== false // old branches without the field = accepting

        return (
          <div
            key={branch.id}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 ${
              accepting ? "border-hospital-border" : "border-red-300 bg-red-50"
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${accepting ? "bg-emerald-600" : "bg-red-600"}`}
              >
                <Siren size={20} />
              </span>
              <div>
                <p className="font-bold text-hospital-navy">{branch.name}</p>
                <p className="text-sm text-hospital-muted">
                  {accepting ? "Accepting patients" : "Diverting ambulances to other hospitals"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(branch)}
              className={`rounded-md px-4 py-2 text-sm font-semibold ${
                accepting ? "border border-red-300 bg-white text-red-600 hover:bg-red-50" : "bg-emerald-600 text-white hover:bg-emerald-700"
              }`}
            >
              {accepting ? "Set to diverting" : "Start accepting"}
            </button>
          </div>
        )
      })}
    </section>
  )
}

export default EmergencyErStatus
