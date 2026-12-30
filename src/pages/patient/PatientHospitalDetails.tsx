import { useEffect } from "react"
import { Link, useOutletContext, useParams } from "react-router-dom"
import { ArrowLeft, MapPin, Navigation, Phone, Siren, Star } from "lucide-react" // CHANGED: Clock, UserRound removed
import PatientAvatar from "../../components/patient/PatientAvatar"
import PatientHospitalDepartments from "../../components/patient/PatientHospitalDepartments" // CHANGED
import PatientHospitalHeader from "../../components/patient/PatientHospitalHeader" // CHANGED
import PatientHospitalOverview from "../../components/patient/PatientHospitalOverview" // CHANGED
import { patientCardClass, patientOutlineButtonClass, patientPrimaryButtonClass } from "../../constants/patientConstants/patientDashboard.constants" // CHANGED
import { patientBedCategoryLabel, patientHospitalTabs } from "../../constants/patientConstants/patientHospital.constants"
import { toDateOnly } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED
import { formatPatientDate, patientPath } from "../../services/helper/patientHelper/patientDashboard.helper" // CHANGED
import { getDirectionsLink } from "../../services/helper/common/map.helper" // CHANGED
import { formatPatientFee } from "../../services/helper/patientHelper/patientDoctor.helper" // CHANGED: joinOrDash removed
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  clearPatientSelectedHospital,
  getPatientHospitalByIdThunk,
  setPatientHospitalTab,
} from "../../store/slice/patientHospital.slice"
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"

// One verified hospital with tab pills (read only)
const PatientHospitalDetails = () => {
  const { patient } = useOutletContext<PatientOutletContext>()
  const { hospitalId = "" } = useParams()
  const dispatch = useAppDispatch()
  const { selectedHospital: hospital, isHospitalLoading, hospitalError, activeTab } = useAppSelector(
    (state) => state.patientHospital,
  )

  useEffect(() => {
    dispatch(getPatientHospitalByIdThunk(hospitalId))
    return () => {
      dispatch(clearPatientSelectedHospital())
    }
  }, [dispatch, hospitalId])

  const backLink = (
    <Link to={patientPath("findHospitals", patient.id)} className="flex items-center gap-2 text-sm text-patient-primary">
      <ArrowLeft size={16} /> Back to hospitals
    </Link>
  )

  if (isHospitalLoading) return <p className="text-sm text-patient-muted">Loading hospital...</p>

  if (hospitalError || !hospital) {
    return (
      <div className="flex flex-col gap-4">
        {backLink}
        <div className={`${patientCardClass} text-center text-sm text-red-600`}>{hospitalError ?? "Hospital not found."}</div>
      </div>
    )
  }

  // CHANGED: number shown on each tab pill (overview has none)
  const tabCounts = {
    overview: 0,
    departments: hospital.departmentList.length,
    branches: hospital.branches.length,
    beds: hospital.freeBeds,
    doctors: hospital.doctors.length,
    reviews: hospital.totalReviews,
  }

  return (
    <div className="flex flex-col gap-6">
      {backLink}

      {/* CHANGED: header moved to its own component */}
      <PatientHospitalHeader hospital={hospital} />

      {/* Tab pills */}
      <div className="flex flex-wrap gap-2">
        {patientHospitalTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => dispatch(setPatientHospitalTab(tab.value))}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              activeTab === tab.value
                ? "bg-patient-primary text-white"
                : "border border-patient-border bg-white text-patient-navy"
            }`}
          >
            {tab.label}
            {tabCounts[tab.value] > 0 && ` (${tabCounts[tab.value]}${tab.value === "beds" ? " free" : ""})`} {/* CHANGED */}
          </button>
        ))}
      </div>

      {/* CHANGED: overview moved to its own component */}
      {activeTab === "overview" && <PatientHospitalOverview hospital={hospital} />}

      {/* CHANGED: departments moved to its own component */}
      {activeTab === "departments" && <PatientHospitalDepartments hospital={hospital} patientId={patient.id} />}

      {/* Branches */}
      {activeTab === "branches" &&
        (hospital.branches.length === 0 ? (
          <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No branches yet.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {hospital.branches.map((item) => (
              <div key={item.id} className={`${patientCardClass} flex flex-col gap-2 text-sm text-patient-muted`}>
                {/* CHANGED: badges, icons and Get directions */}
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-patient-navy">{item.name}</h3>
                  {item.isMain && (
                    <span className="rounded-full bg-patient-bg px-2 py-0.5 text-xs font-semibold text-patient-primary-dark">Main</span>
                  )}
                  {item.emergency && (
                    <span className="flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600">
                      <Siren size={12} /> 24x7 Emergency
                    </span>
                  )}
                </div>
                <span className="flex items-start gap-2">
                  <MapPin size={15} className="mt-0.5 shrink-0" /> {item.address}, {item.city} - {item.pincode}
                </span>
                <span className="flex items-center gap-2">
                  <Phone size={15} className="shrink-0" /> {item.phone}
                </span>
                <a
                  href={getDirectionsLink(item.lat, item.lng, `${item.address}, ${item.city} - ${item.pincode}`)}
                  target="_blank"
                  rel="noreferrer"
                  className={`${patientOutlineButtonClass} mt-auto w-fit`}
                >
                  <Navigation size={15} /> Get directions
                </a>
              </div>
            ))}
          </div>
        ))}

      {/* Beds and ICU */}
      {activeTab === "beds" &&
        (hospital.beds.length === 0 ? (
          <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No bed details yet.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {hospital.beds.map((item) => (
              <div key={item.category} className={`${patientCardClass} flex flex-col gap-3`}>
                {/* CHANGED: free / full badge, bar, price and ventilators */}
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-patient-navy">{patientBedCategoryLabel[item.category] ?? item.category}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      item.free > 0 ? "bg-patient-bg text-patient-primary-dark" : "bg-red-50 text-red-600"
                    }`}
                  >
                    {item.free > 0 ? "Available" : "Full"}
                  </span>
                </div>
                <p className="text-sm text-patient-muted">
                  <span className="text-2xl font-bold text-patient-navy">{item.free}</span> free of {item.total}
                </p>
                {/* green part = free beds */}
                <div className="h-2 overflow-hidden rounded-full bg-patient-bg-soft">
                  <div className="h-full bg-patient-primary" style={{ width: `${(item.free / item.total) * 100}%` }} />
                </div>
                <p className="text-sm text-patient-muted">
                  From {formatPatientFee(item.priceFrom)} per day
                  {item.ventilators > 0 && ` · ${item.ventilators} ventilator(s)`}
                </p>
              </div>
            ))}
          </div>
        ))}

      {/* Doctors -> same details page as Find Doctors */}
      {activeTab === "doctors" &&
        (hospital.doctors.length === 0 ? (
          <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No doctor</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {hospital.doctors.map((doctor) => (
              <div key={doctor.id} className={`${patientCardClass} flex flex-col gap-3`}>
                <div className="flex items-center gap-3">
                  {doctor.photo ? (
                    <img
                      loading="lazy" // CHANGED
                      src={doctor.photo}
                      alt={doctor.name}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <PatientAvatar name={doctor.name} className="h-12 w-12" />
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-patient-navy">Dr. {doctor.name}</h3>
                    <p className="truncate text-sm text-patient-primary">{doctor.specialisation}</p>
                    <p className="truncate text-xs text-patient-muted">
                      {doctor.qualification} · {doctor.experience} yrs · {formatPatientFee(doctor.inPersonFee)}
                    </p>
                  </div>
                </div>
                <Link
                  to={`${patientPath("findDoctors", patient.id)}/doctor/${doctor.id}`}
                  className={`${patientPrimaryButtonClass} mt-auto`}
                >
                  View profile and slots
                </Link>
              </div>
            ))}
          </div>
        ))}

      {/* CHANGED: new tab, admin-approved reviews */}
      {activeTab === "reviews" &&
        (hospital.reviews.length === 0 ? (
          <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No reviews yet.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {hospital.reviews.map((review) => (
              <div key={review.id} className={`${patientCardClass} flex flex-col gap-2 text-sm`}>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-patient-navy">{review.patientName || "Patient"}</h3>
                  <Star size={14} className="fill-amber-400 text-amber-400" /> {review.rating}
                  <span className="ml-auto text-xs text-patient-muted">{formatPatientDate(toDateOnly(review.createdAt))}</span>
                </div>
                <p className="text-patient-muted">{review.comment}</p>
              </div>
            ))}
          </div>
        ))}
    </div>
  )
}

export default PatientHospitalDetails
