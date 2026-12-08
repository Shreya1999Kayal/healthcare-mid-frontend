import { useEffect, type FormEvent } from "react"
import { useOutletContext } from "react-router-dom"
import { RotateCcw, Search } from "lucide-react"
import PatientHospitalCard from "../../components/patient/PatientHospitalCard"
import {
  patientCardClass,
  patientFieldClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  applyPatientHospitalSearch,
  getPatientHospitalFilterOptionsThunk,
  getPatientHospitalsThunk,
  resetPatientHospitalFilters,
  setPatientHospitalFilter,
  setPatientHospitalPage,
  setPatientHospitalSearchText,
} from "../../store/slice/patientHospital.slice"
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"
import type { PatientHospitalFilterPayload } from "../../types/type/patientType/PatientHospital.type"

// CHANGED: new file, patient sees only admin-verified hospitals (Redux, no useState)
const PatientFindHospitals = () => {
  const { patient } = useOutletContext<PatientOutletContext>()
  const dispatch = useAppDispatch()
  const { hospitals, total, totalPages, searchText, filters, filterOptions, isHospitalsLoading, hospitalsError } =
    useAppSelector((state) => state.patientHospital)

  useEffect(() => {
    dispatch(getPatientHospitalFilterOptionsThunk())
  }, [dispatch])

  useEffect(() => {
    dispatch(getPatientHospitalsThunk(filters))
  }, [dispatch, filters])

  const submitSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    dispatch(applyPatientHospitalSearch())
  }

  const changeFilter = (name: PatientHospitalFilterPayload["name"], value: string) => {
    dispatch(setPatientHospitalFilter({ name, value }))
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-patient-navy">Find hospitals</h1>
        <p className="text-sm text-patient-muted">Only hospitals verified by Seva are shown.</p>
      </div>

      {/* Search + filters */}
      <form onSubmit={submitSearch} className={`${patientCardClass} grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4`}>
        <input
          type="text"
          placeholder="Hospital name, city or department"
          value={searchText}
          onChange={(e) => dispatch(setPatientHospitalSearchText(e.target.value))}
          className={patientFieldClass}
        />

        <select value={filters.city} onChange={(e) => changeFilter("city", e.target.value)} className={patientFieldClass}>
          <option value="">All cities</option>
          {filterOptions.cities.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select value={filters.department} onChange={(e) => changeFilter("department", e.target.value)} className={patientFieldClass}>
          <option value="">All departments</option>
          {filterOptions.departments.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <button type="submit" className={`${patientPrimaryButtonClass} flex-1`}>
            <Search size={16} /> Search
          </button>
          <button type="button" onClick={() => dispatch(resetPatientHospitalFilters())} className={patientOutlineButtonClass} title="Reset">
            <RotateCcw size={16} />
          </button>
        </div>

        <label className="flex items-center gap-2 text-sm text-patient-navy">
          <input
            type="checkbox"
            checked={filters.emergency === "true"}
            onChange={(e) => changeFilter("emergency", e.target.checked ? "true" : "")}
          />
          24x7 emergency
        </label>

        <label className="flex items-center gap-2 text-sm text-patient-navy">
          <input
            type="checkbox"
            checked={filters.bedsAvailable === "true"}
            onChange={(e) => changeFilter("bedsAvailable", e.target.checked ? "true" : "")}
          />
          Beds available
        </label>
      </form>

      {/* List */}
      {isHospitalsLoading && <p className="text-sm text-patient-muted">Loading hospitals...</p>}
      {hospitalsError && <p className="text-sm text-red-600">{hospitalsError}</p>}

      {!isHospitalsLoading && !hospitalsError && hospitals.length === 0 && (
        <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No verified hospitals found.</div>
      )}

      {!isHospitalsLoading && hospitals.length > 0 && (
        <>
          <p className="text-sm text-patient-muted">{total} hospital(s) found</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {hospitals.map((hospital) => (
              <PatientHospitalCard key={hospital.id} hospital={hospital} patientId={patient.id} />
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
            onClick={() => dispatch(setPatientHospitalPage(filters.page - 1))}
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
            onClick={() => dispatch(setPatientHospitalPage(filters.page + 1))}
            className={`${patientOutlineButtonClass} disabled:opacity-50`}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default PatientFindHospitals
