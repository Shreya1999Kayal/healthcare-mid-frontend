import { useEffect } from "react"
import { Link, useOutletContext, useParams } from "react-router-dom"
import { Ambulance, ArrowLeft, BedDouble, Building2, MapPin, Phone } from "lucide-react"
import {
  patientCardClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import {
  patientErAcceptingClass,
  patientErDivertingClass,
} from "../../constants/patientConstants/patientEmergency.constants"
import { patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { getBedCategoryLabel } from "../../services/helper/patientHelper/patientEmergency.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { clearPatientSelectedEmergency, getPatientEmergencyByIdThunk } from "../../store/slice/patientEmergency.slice"
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"

// CHANGED: new file, one hospital's emergency details (read-only: no add / edit / delete)
const PatientEmergencyDetails = () => {
  const { patient } = useOutletContext<PatientOutletContext>()
  const { hospitalId = "" } = useParams()
  const dispatch = useAppDispatch()
  const { selectedHospital, isHospitalLoading, hospitalError } = useAppSelector((state) => state.patientEmergency)

  // load the hospital; clear it when leaving the page
  useEffect(() => {
    dispatch(getPatientEmergencyByIdThunk(hospitalId))
    return () => {
      dispatch(clearPatientSelectedEmergency())
    }
  }, [dispatch, hospitalId])

  const backLink = (
    <Link to={patientPath("emergency", patient.id)} className="flex w-fit items-center gap-1 text-sm font-semibold text-patient-primary no-underline">
      <ArrowLeft size={16} /> Back to emergency
    </Link>
  )

  if (isHospitalLoading) return <p className="text-sm text-patient-muted">Loading hospital...</p>

  if (hospitalError || !selectedHospital) {
    return (
      <div className="flex flex-col gap-4">
        {backLink}
        <div className={`${patientCardClass} text-sm text-patient-muted`}>{hospitalError ?? "Hospital not found."}</div>
      </div>
    )
  }

  const hospital = selectedHospital

  return (
    <div className="flex flex-col gap-6">
      {backLink}

      {/* Hospital */}
      <div className={`${patientCardClass} flex flex-col gap-3 md:flex-row md:items-center md:justify-between`}>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-patient-navy">{hospital.hospitalName}</h1>
            <span className={hospital.isAccepting ? patientErAcceptingClass : patientErDivertingClass}>
              {hospital.isAccepting ? "Accepting" : "Diverting"}
            </span>
          </div>
          <p className="flex items-center gap-1 text-sm text-patient-muted">
            <MapPin size={14} /> {hospital.address}, {hospital.city}
          </p>
        </div>
        <a href={`tel:${hospital.emergencyPhone}`} className={patientPrimaryButtonClass}>
          <Phone size={16} /> Emergency {hospital.emergencyPhone}
        </a>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Free beds */}
        <div className={`${patientCardClass} flex flex-col gap-3`}>
          <h2 className="flex items-center gap-2 text-lg font-bold text-patient-navy">
            <BedDouble size={18} /> Free beds ({hospital.totalFreeBeds})
          </h2>
          {hospital.beds.length === 0 ? (
            <p className="text-sm text-patient-muted">No bed details shared yet.</p>
          ) : (
            hospital.beds.map((bed) => (
              <div key={bed.category} className="flex justify-between text-sm">
                <span className="text-patient-navy">{getBedCategoryLabel(bed.category)}</span>
                <span className={bed.free > 0 ? "font-semibold text-green-700" : "font-semibold text-red-600"}>
                  {bed.free} of {bed.total} free
                </span>
              </div>
            ))
          )}
        </div>

        {/* Ambulances */}
        <div className={`${patientCardClass} flex flex-col gap-3`}>
          <h2 className="flex items-center gap-2 text-lg font-bold text-patient-navy">
            <Ambulance size={18} /> Ambulances
          </h2>
          <p className="text-sm text-patient-navy">
            {hospital.ambulancesAvailable > 0
              ? `${hospital.ambulancesAvailable} ambulance(s) available right now`
              : "No ambulance available right now"}
          </p>
        </div>
      </div>

      {/* ER branches */}
      <div className={`${patientCardClass} flex flex-col gap-3`}>
        <h2 className="flex items-center gap-2 text-lg font-bold text-patient-navy">
          <Building2 size={18} /> Emergency branches
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {hospital.branches.map((branch) => (
            <div key={branch.id} className="flex flex-col gap-1 rounded-xl border border-patient-border p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-patient-navy">{branch.name}</span>
                <span className={branch.erAccepting ? patientErAcceptingClass : patientErDivertingClass}>
                  {branch.erAccepting ? "Accepting" : "Diverting"}
                </span>
              </div>
              <span className="text-patient-muted">
                {branch.address}, {branch.city} - {branch.pincode}
              </span>
              <a href={`tel:${branch.phone}`} className="flex w-fit items-center gap-1 font-semibold text-patient-primary no-underline">
                <Phone size={14} /> {branch.phone}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default PatientEmergencyDetails
