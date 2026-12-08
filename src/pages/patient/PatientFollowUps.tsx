import { useEffect } from "react"
import { useOutletContext } from "react-router-dom"
import PatientFollowUpCard from "../../components/patient/PatientFollowUpCard"
import PatientPrescriptionModal from "../../components/patient/PatientPrescriptionModal"
import { patientCardClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientFollowUpTabs } from "../../constants/patientConstants/patientCare.constants"
import { getFollowUpTab, toFollowUpPrescription } from "../../services/helper/patientHelper/patientCare.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  closeFollowUpPrescription,
  getMyFollowUpsThunk,
  openFollowUpPrescription,
  setFollowUpTab,
} from "../../store/slice/patientFollowUp.slice"
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"
import type { PatientFollowUpTab } from "../../types/type/patientType/PatientCare.type"

// CHANGED: new file, follow-up dates set by doctors (read only, booking goes to Find Doctors)
const PatientFollowUps = () => {
  const { patient } = useOutletContext<PatientOutletContext>()
  const dispatch = useAppDispatch()
  const { followUps, isLoading, error, tab, viewId } = useAppSelector((state) => state.patientFollowUp)

  // fresh list every time (patient may have booked since last time)
  useEffect(() => {
    dispatch(getMyFollowUpsThunk())
  }, [dispatch])

  // backend already sends nearest date first
  const shownFollowUps = followUps.filter((followUp) => getFollowUpTab(followUp) === tab)
  const viewing = followUps.find((followUp) => followUp.id === viewId)
  const countTab = (value: PatientFollowUpTab) =>
    followUps.filter((followUp) => getFollowUpTab(followUp) === value).length

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-patient-navy md:text-3xl">Follow-ups</h1>
        <p className="text-sm text-patient-muted">Visits your doctors asked you to come back for.</p>
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {patientFollowUpTabs.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => dispatch(setFollowUpTab(option.value))}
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
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>Loading follow-ups...</p>
      ) : followUps.length === 0 ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>No follow-ups from your doctors.</p>
      ) : shownFollowUps.length === 0 ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>No follow-ups here.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shownFollowUps.map((followUp) => (
            <PatientFollowUpCard
              key={followUp.id}
              followUp={followUp}
              patientId={patient.id}
              onViewPrescription={(id) => dispatch(openFollowUpPrescription(id))}
            />
          ))}
        </div>
      )}

      {/* CHANGED: same modal as Prescriptions, data converted by toFollowUpPrescription */}
      {viewing && (
        <PatientPrescriptionModal
          prescription={toFollowUpPrescription(viewing)}
          onClose={() => dispatch(closeFollowUpPrescription())}
        />
      )}
    </div>
  )
}

export default PatientFollowUps
