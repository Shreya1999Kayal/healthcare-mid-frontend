import { useEffect } from "react"
import { Link, useOutletContext, useParams } from "react-router-dom"
import { ArrowLeft, Building2, Mail, MapPin, Phone, Siren } from "lucide-react"
import PatientAvatar from "../../components/patient/PatientAvatar"
import PatientSaveButton from "../../components/patient/PatientSaveButton" // CHANGED
import { patientCardClass, patientPrimaryButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientBedCategoryLabel, patientHospitalTabs } from "../../constants/patientConstants/patientHospital.constants"
import { patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { formatPatientFee, joinOrDash } from "../../services/helper/patientHelper/patientDoctor.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  clearPatientSelectedHospital,
  getPatientHospitalByIdThunk,
  setPatientHospitalTab,
} from "../../store/slice/patientHospital.slice"
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"

// CHANGED: new file, one verified hospital with tab pills (read only)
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

  return (
    <div className="flex flex-col gap-6">
      {backLink}

      {/* Header */}
      <div className={`${patientCardClass} flex flex-col gap-3 md:flex-row md:items-center`}>
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-patient-bg text-patient-primary">
          <Building2 size={30} />
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-patient-navy">{hospital.name}</h1>
          <p className="text-sm text-patient-primary">
            {hospital.hospitalType} · {hospital.ownership} · Since {hospital.establishedYear}
          </p>
          <p className="flex items-center gap-2 text-sm text-patient-muted">
            <MapPin size={15} /> {hospital.address}, {hospital.city} - {hospital.pincode}
          </p>
        </div>
        <PatientSaveButton favoriteType="hospital" itemId={hospital.id} /> {/* CHANGED */}
        {hospital.emergency && (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-sm font-semibold text-red-600">
            <Siren size={14} /> 24x7 Emergency
          </span>
        )}
      </div>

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
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === "overview" && (
        <div className={`${patientCardClass} grid grid-cols-1 gap-3 text-sm text-patient-navy md:grid-cols-2`}>
          <span className="flex items-center gap-2">
            <Phone size={15} /> {hospital.phone}
          </span>
          <span className="flex items-center gap-2">
            <Siren size={15} /> Emergency: {hospital.emergencyPhone}
          </span>
          <span className="flex items-center gap-2">
            <Mail size={15} /> {hospital.email}
          </span>
          <span>Total beds: {hospital.totalBeds} ({hospital.freeBeds} free)</span>
          <span>Branches: {hospital.branchCount}</span>
          <span>Departments: {joinOrDash(hospital.departments)}</span>
        </div>
      )}

      {/* Departments */}
      {activeTab === "departments" &&
        (hospital.departmentList.length === 0 ? (
          <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No departments yet.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {hospital.departmentList.map((item) => (
              <div key={item.id} className={`${patientCardClass} flex flex-col gap-1 text-sm text-patient-muted`}>
                <h3 className="text-base font-bold text-patient-navy">{item.name}</h3>
                <span>Head: {item.head}</span>
                <span>Floor: {item.floor}</span>
                <span>OPD: {item.opdTimings}</span>
                {item.phone && <span>Phone: {item.phone}</span>}
                <span>Services: {joinOrDash(item.services)}</span>
              </div>
            ))}
          </div>
        ))}

      {/* Branches */}
      {activeTab === "branches" &&
        (hospital.branches.length === 0 ? (
          <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No branches yet.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {hospital.branches.map((item) => (
              <div key={item.id} className={`${patientCardClass} flex flex-col gap-1 text-sm text-patient-muted`}>
                <h3 className="text-base font-bold text-patient-navy">
                  {item.name} {item.isMain && <span className="text-xs text-patient-primary">(Main)</span>}
                </h3>
                <span>
                  {item.address}, {item.city} - {item.pincode}
                </span>
                <span>Phone: {item.phone}</span>
                <span className={item.emergency ? "text-red-600" : ""}>
                  Emergency: {item.emergency ? "Open 24x7" : "Not available"}
                </span>
              </div>
            ))}
          </div>
        ))}

      {/* Beds and ICU */}
      {activeTab === "beds" &&
        (hospital.beds.length === 0 ? (
          <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No bed details yet.</div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {hospital.beds.map((item) => (
              <div key={item.category} className={`${patientCardClass} text-center`}>
                <p className="text-sm text-patient-muted">{patientBedCategoryLabel[item.category] ?? item.category}</p>
                <p className="text-2xl font-bold text-patient-navy">{item.free}</p>
                <p className="text-xs text-patient-muted">free of {item.total}</p>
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
                    <img src={doctor.photo} alt={doctor.name} className="h-12 w-12 rounded-full object-cover" />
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
    </div>
  )
}

export default PatientHospitalDetails
