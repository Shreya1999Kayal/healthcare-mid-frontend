import { useEffect, type FormEvent } from "react"
import { useOutletContext } from "react-router-dom"
import { RotateCcw, Search } from "lucide-react"
import PatientEmergencyCard from "../../components/patient/PatientEmergencyCard"
import PatientActiveRequests from "../../components/patient/PatientActiveRequests" // CHANGED
import PatientEmergencyRequestDialog from "../../components/patient/PatientEmergencyRequestDialog" // CHANGED
import SevaMap from "../../components/common/map/SevaMap" // CHANGED
import {
  patientCardClass,
  patientFieldClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { PATIENT_REQUEST_POLL_MS } from "../../constants/patientConstants/patientEmergencyRequest.constants" // CHANGED
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { usePatientLiveShare } from "../../hooks/usePatientLiveShare" // CHANGED
import { getCurrentLocation } from "../../services/helper/common/location.helper" // CHANGED
import { getDirectionsLink, makeMarker } from "../../services/helper/common/map.helper" // CHANGED
import { isOpenRequest } from "../../services/helper/patientHelper/patientEmergencyRequest.helper" // CHANGED
import {
  applyPatientEmergencySearch,
  getPatientEmergencyFilterOptionsThunk,
  getPatientEmergencyThunk,
  resetPatientEmergencyFilters,
  setPatientEmergencyAcceptingOnly,
  setPatientEmergencyFilter,
  setPatientEmergencySearchText,
} from "../../store/slice/patientEmergency.slice"
import {
  getMyEmergencyRequestsThunk,
  setPatientLocation,
  setPatientLocationError,
} from "../../store/slice/patientEmergencyRequest.slice" // CHANGED
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"

// Patient Emergency: hospitals + map + my open requests (Redux, no useState)
const PatientEmergency = () => {
  const { patient } = useOutletContext<PatientOutletContext>() // only for the patient id in links
  const dispatch = useAppDispatch()
  const { hospitals, total, searchText, filters, filterOptions, isHospitalsLoading, hospitalsError } = useAppSelector(
    (state) => state.patientEmergency,
  )
  const { requests, patientLocation, locationError } = useAppSelector((state) => state.patientEmergencyRequest) // CHANGED
  const hasOpenRequest = requests.some(isOpenRequest) // CHANGED

  usePatientLiveShare() // CHANGED: GPS on only while "Share live location" is on

  // city dropdown once
  useEffect(() => {
    dispatch(getPatientEmergencyFilterOptionsThunk())
  }, [dispatch])

  // filters changed (search applied, city, accepting only, reset) -> load hospitals
  useEffect(() => {
    dispatch(getPatientEmergencyThunk(filters))
  }, [dispatch, filters])

  // CHANGED: my location (for the 📍 pin) + my requests, once
  useEffect(() => {
    getCurrentLocation().then(({ location, error }) => {
      if (location) dispatch(setPatientLocation(location))
      else dispatch(setPatientLocationError(error))
    })
    dispatch(getMyEmergencyRequestsThunk())
  }, [dispatch])

  // CHANGED: while a request is open, reload every 15s (hospital reply, 🚑 moves, ETA)
  useEffect(() => {
    if (!hasOpenRequest) return
    const timer = setInterval(() => dispatch(getMyEmergencyRequestsThunk()), PATIENT_REQUEST_POLL_MS)
    return () => clearInterval(timer) // stops when nothing is open or the page closes
  }, [dispatch, hasOpenRequest])

  // CHANGED: 📍 me + 🏥 every ER branch that has a pin
  const mapMarkers = [
    ...makeMarker("me", "patient", patientLocation?.lat, patientLocation?.lng, "You are here"),
    ...hospitals.flatMap((hospital) =>
      hospital.branches.flatMap((branch) =>
        makeMarker(
          `branch-${branch.id}`,
          "hospital",
          branch.lat,
          branch.lng,
          <div className="flex flex-col gap-1">
            <strong>{hospital.hospitalName}</strong>
            <span>{branch.name}</span>
            <span>
              {branch.erAccepting ? "Accepting" : "Diverting"} · {hospital.totalFreeBeds} free bed(s)
            </span>
            <a href={getDirectionsLink(branch.lat, branch.lng, `${branch.address}, ${branch.city}`)} target="_blank" rel="noreferrer">
              Get directions
            </a>
          </div>,
        ),
      ),
    ),
  ]

  const submitSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    dispatch(applyPatientEmergencySearch())
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-patient-navy">Emergency</h1>
        <p className="text-sm text-patient-muted">
          Verified hospitals with a 24x7 emergency room. In a life-threatening emergency, call 112 or the hospital directly.
        </p>
      </div>

      {/* CHANGED: my open requests + live ambulance */}
      <PatientActiveRequests />

      {/* CHANGED: map */}
      {mapMarkers.length > 0 && <SevaMap markers={mapMarkers} heightClass="h-72" />}
      {locationError && <p className="text-xs text-patient-muted">{locationError}</p>}

      {/* Search + filters */}
      <form onSubmit={submitSearch} className={`${patientCardClass} grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4`}>
        <input
          type="text"
          placeholder="Hospital name"
          value={searchText}
          onChange={(e) => dispatch(setPatientEmergencySearchText(e.target.value))}
          className={patientFieldClass}
        />

        <select
          value={filters.city}
          onChange={(e) => dispatch(setPatientEmergencyFilter({ name: "city", value: e.target.value }))}
          className={patientFieldClass}
        >
          <option value="">All cities</option>
          {filterOptions.cities.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 text-sm text-patient-navy">
          <input
            type="checkbox"
            checked={filters.acceptingOnly}
            onChange={(e) => dispatch(setPatientEmergencyAcceptingOnly(e.target.checked))}
          />
          Accepting patients only
        </label>

        <div className="flex gap-2">
          <button type="submit" className={`${patientPrimaryButtonClass} flex-1`}>
            <Search size={16} /> Search
          </button>
          <button type="button" onClick={() => dispatch(resetPatientEmergencyFilters())} className={patientOutlineButtonClass} title="Reset">
            <RotateCcw size={16} />
          </button>
        </div>
      </form>

      {/* List */}
      {isHospitalsLoading && <p className="text-sm text-patient-muted">Loading emergency hospitals...</p>}
      {hospitalsError && <p className="text-sm text-red-600">{hospitalsError}</p>}

      {!isHospitalsLoading && !hospitalsError && hospitals.length === 0 && (
        <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No emergency hospitals found.</div>
      )}

      {!isHospitalsLoading && hospitals.length > 0 && (
        <>
          <p className="text-sm text-patient-muted">{total} hospital(s) found</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {hospitals.map((hospital) => (
              <PatientEmergencyCard key={hospital.id} hospital={hospital} patientId={patient.id} />
            ))}
          </div>
        </>
      )}

      {/* CHANGED: Request ambulance / I'm coming / Book bed */}
      <PatientEmergencyRequestDialog />
    </div>
  )
}

export default PatientEmergency
