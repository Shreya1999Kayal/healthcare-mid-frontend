import { useEffect, type FormEvent } from "react"
import { useOutletContext } from "react-router-dom"
import { RotateCcw, Search } from "lucide-react"
import PatientDoctorCard from "../../components/patient/PatientDoctorCard"
import {
  patientCardClass,
  patientFieldClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  applyPatientDoctorSearch,
  getPatientDoctorFilterOptionsThunk,
  getPatientDoctorsThunk,
  resetPatientDoctorFilters,
  setPatientDoctorFilter,
  setPatientDoctorPage,
  setPatientDoctorSearchText,
} from "../../store/slice/patientDoctor.slice"
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"
import type { PatientDoctorFilterPayload } from "../../types/type/patientType/PatientDoctor.type"

// CHANGED: new file, patient sees only admin-verified doctors (Redux, no useState)
const PatientFindDoctors = () => {
  const { patient } = useOutletContext<PatientOutletContext>() // only for the patient id in links
  const dispatch = useAppDispatch()
  const { doctors, total, totalPages, searchText, filters, filterOptions, isDoctorsLoading, doctorsError } =
    useAppSelector((state) => state.patientDoctor)

  // dropdown options once
  useEffect(() => {
    dispatch(getPatientDoctorFilterOptionsThunk())
  }, [dispatch])

  // filters changed (search applied, dropdown, page, reset) -> load doctors
  useEffect(() => {
    dispatch(getPatientDoctorsThunk(filters))
  }, [dispatch, filters])

  const submitSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    dispatch(applyPatientDoctorSearch())
  }

  const changeFilter = (name: PatientDoctorFilterPayload["name"], value: string) => {
    dispatch(setPatientDoctorFilter({ name, value }))
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-patient-navy">Find doctors</h1>
        <p className="text-sm text-patient-muted">Only doctors verified by Seva are shown.</p>
      </div>

      {/* Search + filters */}
      <form onSubmit={submitSearch} className={`${patientCardClass} grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5`}>
        <input
          type="text"
          placeholder="Doctor name or specialisation"
          value={searchText}
          onChange={(e) => dispatch(setPatientDoctorSearchText(e.target.value))}
          className={patientFieldClass}
        />

        <select value={filters.specialisation} onChange={(e) => changeFilter("specialisation", e.target.value)} className={patientFieldClass}>
          <option value="">All specialisations</option>
          {filterOptions.specialisations.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select value={filters.city} onChange={(e) => changeFilter("city", e.target.value)} className={patientFieldClass}>
          <option value="">All cities</option>
          {filterOptions.cities.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select value={filters.language} onChange={(e) => changeFilter("language", e.target.value)} className={patientFieldClass}>
          <option value="">All languages</option>
          {filterOptions.languages.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <button type="submit" className={`${patientPrimaryButtonClass} flex-1`}>
            <Search size={16} /> Search
          </button>
          <button type="button" onClick={() => dispatch(resetPatientDoctorFilters())} className={patientOutlineButtonClass} title="Reset">
            <RotateCcw size={16} />
          </button>
        </div>
      </form>

      {/* List */}
      {isDoctorsLoading && <p className="text-sm text-patient-muted">Loading doctors...</p>}
      {doctorsError && <p className="text-sm text-red-600">{doctorsError}</p>}

      {!isDoctorsLoading && !doctorsError && doctors.length === 0 && (
        <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No verified doctors found.</div>
      )}

      {!isDoctorsLoading && doctors.length > 0 && (
        <>
          <p className="text-sm text-patient-muted">{total} doctor(s) found</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {doctors.map((doctor) => (
              <PatientDoctorCard key={doctor.id} doctor={doctor} patientId={patient.id} />
            ))}
          </div>
        </>
      )}

      {/* Pages */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={filters.page === 1}
            onClick={() => dispatch(setPatientDoctorPage(filters.page - 1))}
            className={`${patientOutlineButtonClass} disabled:opacity-50`}
          >
            Prev
          </button>
          <span className="text-sm text-patient-navy">
            Page {filters.page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={filters.page === totalPages}
            onClick={() => dispatch(setPatientDoctorPage(filters.page + 1))}
            className={`${patientOutlineButtonClass} disabled:opacity-50`}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default PatientFindDoctors
