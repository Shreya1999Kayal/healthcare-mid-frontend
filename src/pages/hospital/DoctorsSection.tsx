import { useEffect } from "react" // CHANGED: no useState, everything is in Redux
import { Layers, Plus, Search, Stethoscope } from "lucide-react"
import { toast } from "sonner" // CHANGED: show API errors
import HospitalDoctorsTable from "../../components/hospital/HospitalDoctorsTable"
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import VerifiedDoctorPicker from "../../components/hospital/VerifiedDoctorPicker" // CHANGED: replaces HospitalDoctorForm
import { hospitalCardClass, hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { filterHospitalDoctors } from "../../services/helper/hospitalHelper/hospitalDoctor.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getHospitalDoctorsThunk,
  getVerifiedDoctorsThunk,
  openPicker,
  removeHospitalDoctorThunk,
  setDoctorSearch,
} from "../../store/slice/hospitalDoctor.slice" // CHANGED
import type { HospitalDoctor } from "../../types/type/hospitalType/HospitalDoctor.type"

const DoctorsSection = () => {
  const dispatch = useAppDispatch()
  const { hospitalDoctors, isLoading, isError, search, message, isPickerOpen, busyId } = useAppSelector(
    (state) => state.hospitalDoctor,
  ) // CHANGED: real doctors from the API (mock removed)

  // CHANGED: load when the page opens (new hospital gets an empty list)
  useEffect(() => {
    dispatch(getHospitalDoctorsThunk())
  }, [dispatch])

  const shownDoctors = filterHospitalDoctors(hospitalDoctors, search)
  const specialisationCount = new Set(hospitalDoctors.map((doctor) => doctor.specialisation)).size

  // CHANGED: open the card + load verified doctors
  const openAdd = () => {
    dispatch(openPicker())
    dispatch(getVerifiedDoctorsThunk())
  }

  // CHANGED: removes the link on the backend (doctor account stays)
  const removeDoctor = async (doctor: HospitalDoctor) => {
    if (!window.confirm(`Remove ${doctor.name} from this hospital?`)) return

    const response = await dispatch(removeHospitalDoctorThunk(doctor.id))

    if (removeHospitalDoctorThunk.rejected.match(response)) {
      toast.error(response.payload?.message ?? "Could not remove the doctor.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Doctors</h1>
          <p className="text-sm text-hospital-muted">Admin-verified doctors linked to your hospital.</p>
        </div>
        {!isPickerOpen && (
          <button
            type="button"
            onClick={openAdd}
            className="flex items-center gap-2 rounded-md bg-hospital-primary px-4 py-2 text-sm font-semibold text-white hover:bg-hospital-primary-dark"
          >
            <Plus size={16} /> Add doctor
          </button>
        )}
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}

      {/* CHANGED: On leave / Available cards removed (no availability in the API yet) */}
      <div className="grid gap-4 sm:grid-cols-2">
        <HospitalSummaryCard label="Total doctors" value={hospitalDoctors.length} hint="Linked to this hospital" icon={Stethoscope} />
        <HospitalSummaryCard label="Specialisations" value={specialisationCount} hint="Different specialities" icon={Layers} />
      </div>

      {isPickerOpen && <VerifiedDoctorPicker />}

      <div className={`${hospitalCardClass} flex flex-wrap items-center gap-3`}>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-hospital-muted" />
          <input
            value={search}
            onChange={(e) => dispatch(setDoctorSearch(e.target.value))}
            placeholder="Search name, doctor ID or specialisation"
            aria-label="Search doctors"
            className={`${hospitalFieldClass} w-full pl-9`}
          />
        </div>
      </div>

      {/* CHANGED: loading -> error -> empty ("No doctor") -> no search match -> table */}
      {isLoading && hospitalDoctors.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>Loading doctors...</p>
      ) : isError ? (
        <p className={`${hospitalCardClass} text-center text-sm text-red-600`}>{isError}</p>
      ) : hospitalDoctors.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No doctor yet. Add a verified doctor.</p>
      ) : shownDoctors.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No doctors match your search.</p>
      ) : (
        <HospitalDoctorsTable doctors={shownDoctors} busyId={busyId} onRemove={removeDoctor} />
      )}
    </div>
  )
}

export default DoctorsSection
