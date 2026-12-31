import { Link } from "react-router-dom"
import { toast } from "sonner"
import { Ambulance, BedDouble, Copy, Footprints, MapPin, Navigation, Phone, Share2 } from "lucide-react"
import {
  patientCardClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { getBedCategoryLabel } from "../../services/helper/patientHelper/patientEmergency.helper"
import { getCurrentLocation } from "../../services/helper/common/location.helper" // CHANGED
import { getDirectionsLink, getMapPointLink, getWhatsappLink } from "../../services/helper/common/map.helper" // CHANGED
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED: useAppSelector, to read my requests
import { isOpenRequest } from "../../services/helper/patientHelper/patientEmergencyRequest.helper" // CHANGED: pending or accepted
import { openEmergencyDialog, setPatientLocation } from "../../store/slice/patientEmergencyRequest.slice" // CHANGED
import type { PatientEmergencyCardProps } from "../../types/interface/patientInterface/PatientEmergency.interface"
import type { EmergencyRequestType } from "../../types/type/patientType/PatientEmergencyRequest.type"

// CHANGED: Call button removed -> Get directions (main) + Request ambulance + small actions
const smallButtonClass = `${patientOutlineButtonClass} flex-1 px-2 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50`

// CHANGED: highlighted style after the ambulance is requested (amber = waiting, green = accepted)
const requestedButtonClass =
  "flex flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-md border-2 px-4 py-2 text-sm font-semibold"

const PatientEmergencyCard = ({ hospital, patientId }: PatientEmergencyCardProps) => {
  const dispatch = useAppDispatch()

  // CHANGED: my open ambulance request to THIS hospital (undefined = not requested)
  const requests = useAppSelector((state) => state.patientEmergencyRequest.requests)
  const ambulanceRequest = requests.find(
    (request) => request.type === "ambulance" && request.hospitalId === hospital.id && isOpenRequest(request),
  )

  const targetBranch = hospital.branches[0] // Get directions goes here
  const canRequest = hospital.branches.length > 0
  const freeBeds = hospital.beds.filter((bed) => bed.free > 0)

  const directionsLink = targetBranch
    ? getDirectionsLink(targetBranch.lat, targetBranch.lng, `${targetBranch.address}, ${targetBranch.city}`)
    : getDirectionsLink(null, null, `${hospital.address}, ${hospital.city}`)

  // Request ambulance / I'm coming / Book bed -> one dialog
  const openRequest = (type: EmergencyRequestType) => {
    dispatch(
      openEmergencyDialog({
        type,
        hospitalId: hospital.id,
        hospitalName: hospital.hospitalName,
        branchOptions: hospital.branches.map((branch) => ({ id: branch.id, name: branch.name })),
        bedOptions: freeBeds.map((bed) => ({ category: bed.category, free: bed.free })),
      }),
    )
  }

  // navigator.clipboard = browser built-in copy
  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(hospital.emergencyPhone)
      toast.success("Number copied")
    } catch {
      toast.error("Could not copy. Please note the number down.")
    }
  }

  // WhatsApp a Google Maps link of where I am (family picks the contact)
  const shareWithFamily = async () => {
    const { location, error } = await getCurrentLocation()
    if (!location) {
      toast.error(error)
      return
    }
    dispatch(setPatientLocation(location))
    const text = `I need help. I am going to ${hospital.hospitalName}. My location: ${getMapPointLink(location.lat, location.lng)}`
    window.open(getWhatsappLink(text), "_blank")
  }

  return (
    <div className={`${patientCardClass} flex flex-col gap-4`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold text-patient-navy">{hospital.hospitalName}</h3>
          <p className="flex items-center gap-1 text-xs text-patient-muted">
            <MapPin size={13} /> {hospital.city}
          </p>
        </div>
      </div>

      {/* ER branches, each with its own directions */}
      <div className="flex flex-col gap-1.5 text-sm">
        {hospital.branches.map((branch) => (
          <div key={branch.id} className="flex items-center justify-between gap-2">
            <span className="truncate text-patient-navy">{branch.name}</span>
            <span className="flex shrink-0 items-center gap-2">
              <a
                href={getDirectionsLink(branch.lat, branch.lng, `${branch.address}, ${branch.city}`)}
                target="_blank"
                rel="noreferrer"
                title="Directions to this branch"
                className="text-patient-primary"
              >
                <Navigation size={15} />
              </a>
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1.5 text-sm text-patient-muted">
        {/* CHANGED: number as plain text + copy icon */}
        <span className="flex items-center gap-2">
          <Phone size={15} /> {hospital.emergencyPhone}
          <button type="button" onClick={copyNumber} title="Copy number" className="text-patient-primary">
            <Copy size={14} />
          </button>
        </span>
        <span className="flex items-center gap-2">
          <BedDouble size={15} /> {hospital.totalFreeBeds} free bed(s)
          {hospital.beds.length > 0 &&
            ` (${hospital.beds.map((bed) => `${getBedCategoryLabel(bed.category)} ${bed.free}`).join(", ")})`}
        </span>
        <span className="flex items-center gap-2">
          <Ambulance size={15} /> {hospital.ambulancesAvailable} ambulance(s) available
        </span>
      </div>

      {/* CHANGED: main actions */}
      <div className="mt-auto flex gap-2">
        <a href={directionsLink} target="_blank" rel="noreferrer" className={`${patientPrimaryButtonClass} flex-1`}>
          <Navigation size={16} /> Get directions
        </a>
        {/* CHANGED: already requested -> highlighted and can't be clicked again */}
        {ambulanceRequest ? (
          <button
            type="button"
            disabled
            title="You already requested an ambulance here"
            className={`${requestedButtonClass} ${
              ambulanceRequest.status === "accepted"
                ? "border-green-500 bg-green-50 text-green-700"
                : "border-amber-400 bg-amber-50 text-amber-700"
            }`}
          >
            <Ambulance size={16} />
            {ambulanceRequest.status === "accepted" ? "Ambulance accepted" : "Ambulance requested"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openRequest("ambulance")}
            disabled={!canRequest || hospital.ambulancesAvailable === 0}
            title={hospital.ambulancesAvailable === 0 ? "No ambulance free right now" : "Request an ambulance"}
            className={`${patientOutlineButtonClass} flex-1 disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <Ambulance size={16} /> Request ambulance
          </button>
        )}
      </div>

      {/* CHANGED: small actions */}
      {/* CHANGED: 2x2 grid so labels don't wrap */}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => openRequest("arrival")} disabled={!canRequest} className={smallButtonClass}>
          <Footprints size={14} /> I'm coming
        </button>
        <button type="button" onClick={() => openRequest("bed")} disabled={!canRequest || freeBeds.length === 0} className={smallButtonClass}>
          <BedDouble size={14} /> Book bed
        </button>
        <button type="button" onClick={shareWithFamily} className={smallButtonClass}>
          <Share2 size={14} /> Share location
        </button>
        <Link to={`${patientPath("emergency", patientId)}/hospital/${hospital.id}`} className={smallButtonClass}>
          Details
        </Link>
      </div>
    </div>
  )
}

export default PatientEmergencyCard
