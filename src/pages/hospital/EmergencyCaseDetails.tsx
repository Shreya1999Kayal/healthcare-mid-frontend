import { Link, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import EmergencyCaseCard from "../../components/hospital/EmergencyCaseCard"
import EmergencyCaseForm from "../../components/hospital/EmergencyCaseForm"
import EmergencyTimeline from "../../components/hospital/EmergencyTimeline"
import { HOSPITAL_BASE_PATH, hospitalCardClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { caseTypeLabels } from "../../constants/hospitalConstants/hospitalEmergency.constants"
import {
  formatEmergencyTime,
  getActiveBranches,
  getFreeWards,
  getOpenDepartments,
  isActiveEmergency,
} from "../../services/helper/hospitalHelper/hospitalEmergency.helper"
import { useAppSelector } from "../../hooks/useRedux"
import { useHospitalEmergency } from "../../hooks/useHospitalEmergency"
import type { EmergencyCaseFormValues } from "../../types/type/hospitalType/HospitalEmergency.type"

// CHANGED: full page for one case -> card + timeline + edit form (no useState, messages are toasts)
const EmergencyCaseDetails = () => {
  const { id, caseId } = useParams()
  const navigate = useNavigate()
  const { emergencyCases, branches, departments, wards, isLoading } = useAppSelector((state) => state.hospital)

  const { saveCase, assignCase, changeStatus } = useHospitalEmergency((message) => toast.success(message))

  const listPath = `${HOSPITAL_BASE_PATH}/emergency/${id}`
  const emergencyCase = emergencyCases.find((item) => item.id === caseId)

  if (!emergencyCase) {
    return (
      <div className={`${hospitalCardClass} flex flex-col items-center gap-3 text-center`}>
        <p className="text-sm text-hospital-muted">{isLoading ? "Loading case..." : "Case not found."}</p>
        <Link to={listPath} className="text-sm font-semibold text-hospital-primary hover:underline">
          Back to emergency
        </Link>
      </div>
    )
  }

  const saveChanges = (values: EmergencyCaseFormValues) => {
    saveCase({ id: emergencyCase.id, values })
  }

  return (
    <div className="flex flex-col gap-6">
      <Link to={listPath} className="flex w-fit items-center gap-2 text-sm font-semibold text-hospital-primary hover:underline">
        <ArrowLeft size={16} /> Back to emergency
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">{emergencyCase.patient}</h1>
        <p className="text-sm text-hospital-muted">
          {caseTypeLabels[emergencyCase.caseType]} · Reported at {formatEmergencyTime(emergencyCase.reportedAt)}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <EmergencyCaseCard
          emergencyCase={emergencyCase}
          departments={getOpenDepartments(departments)}
          wards={getFreeWards(wards)}
          onAssign={assignCase}
          onStatusChange={changeStatus}
        />

        <section className={`${hospitalCardClass} flex flex-col gap-4`}>
          <h2 className="text-lg font-bold text-hospital-navy">Timeline</h2>
          <EmergencyTimeline timeline={emergencyCase.timeline} />
        </section>
      </div>

      {/* Edit only while the case is active; Cancel goes back to the list */}
      {isActiveEmergency(emergencyCase.status) && (
        <EmergencyCaseForm
          key={emergencyCase.id}
          emergencyCase={emergencyCase}
          branches={getActiveBranches(branches)}
          departments={getOpenDepartments(departments)}
          ambulances={[]}
          onSave={saveChanges}
          onCancel={() => navigate(listPath)}
        />
      )}
    </div>
  )
}

export default EmergencyCaseDetails
