import PatientRequestItem from "./PatientRequestItem"
import { patientCardClass } from "../../constants/patientConstants/patientDashboard.constants"
import { isOpenRequest } from "../../services/helper/patientHelper/patientEmergencyRequest.helper"
import { useAppSelector } from "../../hooks/useRedux"

// CHANGED: new file - strip above the hospital list, only open requests
const PatientActiveRequests = () => {
  const requests = useAppSelector((state) => state.patientEmergencyRequest.requests)
  const openRequests = requests.filter(isOpenRequest)

  if (openRequests.length === 0) return null

  return (
    <div className={`${patientCardClass} flex flex-col gap-3`}>
      <h2 className="text-lg font-bold text-patient-navy">Your open requests</h2>
      {openRequests.map((request) => (
        <PatientRequestItem key={request.id} request={request} />
      ))}
    </div>
  )
}

export default PatientActiveRequests
