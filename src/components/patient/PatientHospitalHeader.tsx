import { BadgeCheck, Building2, MapPin, Navigation, Siren, Star, Stethoscope } from "lucide-react"
import PatientSaveButton from "./PatientSaveButton"
import { patientOutlineButtonClass, patientPrimaryButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { getRatingText } from "../../services/helper/patientHelper/patientDoctor.helper"
import { getDirectionsLink } from "../../services/helper/common/map.helper"
import { useAppDispatch } from "../../hooks/useRedux"
import { setPatientHospitalTab } from "../../store/slice/patientHospital.slice"
import type { PatientHospitalSectionProps } from "../../types/interface/patientInterface/PatientHospital.interface"

// CHANGED: new file, top card of the hospital details page
const PatientHospitalHeader = ({ hospital }: PatientHospitalSectionProps) => {
  const dispatch = useAppDispatch()

  const cover = hospital.photos[0]?.url // first photo = cover
  const fullAddress = `${hospital.address}, ${hospital.city} - ${hospital.pincode}`
  const mainBranch = hospital.branches.find((branch) => branch.isMain)

  return (
    <section className="overflow-hidden rounded-2xl border border-patient-border bg-white shadow-sm shadow-patient-navy/10">
      {/* Cover photo, only when the hospital uploaded one */}
      {cover && <img src={cover} alt={hospital.name} className="h-52 w-full object-cover" />}

      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-start gap-4">
          <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-patient-bg text-patient-primary sm:flex">
            <Building2 size={30} />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <h1 className="text-2xl font-bold text-patient-navy">{hospital.name}</h1>
            {hospital.tagline && <p className="text-sm text-patient-muted">{hospital.tagline}</p>}
            <p className="text-sm font-semibold text-patient-primary-dark">
              {hospital.hospitalType} · {hospital.ownership} · Since {hospital.establishedYear}
            </p>
            <p className="flex items-start gap-2 text-sm text-patient-muted">
              <MapPin size={15} className="mt-0.5 shrink-0" /> {fullAddress}
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="flex items-center gap-1 rounded-full bg-patient-bg px-3 py-1 text-patient-primary-dark">
                <BadgeCheck size={14} /> Verified by Seva
              </span>
              <span className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-amber-800">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                {getRatingText(hospital.averageRating, hospital.totalReviews)}
              </span>
              {hospital.emergency && (
                <span className="flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-red-600">
                  <Siren size={14} /> 24x7 Emergency
                </span>
              )}
            </div>
          </div>

          <PatientSaveButton favoriteType="hospital" itemId={hospital.id} />
        </div>

        {/* Main actions */}
        <div className="flex flex-wrap gap-3 border-t border-patient-border/60 pt-5">
          <button type="button" onClick={() => dispatch(setPatientHospitalTab("doctors"))} className={patientPrimaryButtonClass}>
            <Stethoscope size={16} /> See doctors
          </button>
          <a
            href={getDirectionsLink(mainBranch?.lat, mainBranch?.lng, fullAddress)}
            target="_blank"
            rel="noreferrer"
            className={patientOutlineButtonClass}
          >
            <Navigation size={16} /> Get directions
          </a>
        </div>
      </div>
    </section>
  )
}

export default PatientHospitalHeader
