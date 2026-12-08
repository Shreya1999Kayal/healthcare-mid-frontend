import { useEffect } from "react" // CHANGED: useState removed, fetch on open
import { Pill } from "lucide-react"
import PatientPrescriptionModal from "../../components/patient/PatientPrescriptionModal"
import { patientCardClass, patientPrimaryButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { toPatientPrescription } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import {
  closePrescription,
  getMyPrescriptionsThunk,
  openPrescription,
} from "../../store/slice/patientPrescription.slice" // CHANGED

// Read only: written by doctors after a visit
// CHANGED: API instead of mock data, no useState (all in patientPrescription.slice)
const Prescriptions = () => {
  const dispatch = useAppDispatch()
  const { prescriptions, isLoading, error, viewId } = useAppSelector((state) => state.patientPrescription)

  // CHANGED: fresh list every time (doctor may have written a new one)
  useEffect(() => {
    dispatch(getMyPrescriptionsThunk())
  }, [dispatch])

  // CHANGED: backend already sends newest first, so no sort; convert to the card/modal shape
  const shownPrescriptions = prescriptions.map(toPatientPrescription)
  const viewing = shownPrescriptions.find((prescription) => prescription.id === viewId)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-patient-navy md:text-3xl">Prescriptions</h1>
        <p className="text-sm text-patient-muted">Prescriptions from your doctors. Open one to print it.</p>
      </div>

      {/* CHANGED: API error */}
      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}

      {/* CHANGED: loading text */}
      {isLoading ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>Loading prescriptions...</p>
      ) : shownPrescriptions.length === 0 ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>No prescriptions yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shownPrescriptions.map((prescription) => (
            <article key={prescription.id} className={`${patientCardClass} flex flex-col gap-3`}>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-patient-bg-soft text-patient-primary-dark">
                  <Pill size={20} />
                </span>
                <div>
                  <p className="font-bold text-patient-navy">{prescription.doctor}</p>
                  <p className="text-sm text-patient-muted">
                    {prescription.speciality} · {formatPatientDate(prescription.date)}
                  </p>
                  {/* CHANGED: chamber / hospital name from API */}
                  {prescription.hospital && <p className="text-xs text-patient-muted">{prescription.hospital}</p>}
                </div>
              </div>
              <p className="text-sm text-patient-navy">
                <span className="font-semibold">Diagnosis:</span> {prescription.diagnosis}
              </p>
              <p className="text-sm text-patient-muted">{prescription.medicines.length} medicines</p>
              <button
                type="button"
                onClick={() => dispatch(openPrescription(prescription.id))} // CHANGED: Redux instead of setOpenId
                className={`${patientPrimaryButtonClass} self-start`}
              >
                View and print
              </button>
            </article>
          ))}
        </div>
      )}

      {/* CHANGED: close via Redux */}
      {viewing && <PatientPrescriptionModal prescription={viewing} onClose={() => dispatch(closePrescription())} />}
    </div>
  )
}

export default Prescriptions
