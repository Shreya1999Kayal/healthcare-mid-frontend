import { useEffect } from "react" // CHANGED: no useState, everything is in Redux
import { Layers, Plus, Search, Stethoscope } from "lucide-react"
import { toast } from "sonner" // CHANGED: show API errors
import HospitalDoctorsTable from "../../components/hospital/HospitalDoctorsTable"
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import HospitalDoctorRequests from "../../components/hospital/HospitalDoctorRequests" // CHANGED
import VerifiedDoctorPicker from "../../components/hospital/VerifiedDoctorPicker" // CHANGED: replaces HospitalDoctorForm
import { hospitalCardClass, hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { filterHospitalDoctors } from "../../services/helper/hospitalHelper/hospitalDoctor.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  addHospitalDoctorThunk, // CHANGED: Resend
  getHospitalDoctorRequestsThunk, // CHANGED
  getHospitalDoctorsThunk,
  getVerifiedDoctorsThunk,
  openPicker,
  removeHospitalDoctorThunk,
  setDoctorSearch,
} from "../../store/slice/hospitalDoctor.slice" // CHANGED
import type { HospitalDoctor, HospitalDoctorRequest } from "../../types/type/hospitalType/HospitalDoctor.type" // CHANGED
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const DoctorsSection = () => {
  const dispatch = useAppDispatch()
  // CHANGED: + doctorRequests
  const { hospitalDoctors, doctorRequests, isLoading, isError, search, message, isPickerOpen, busyId } = useAppSelector(
    (state) => state.hospitalDoctor,
  ) // CHANGED: real doctors from the API (mock removed)

  // CHANGED: load when the page opens (new hospital gets an empty list)
  useEffect(() => {
    dispatch(getHospitalDoctorsThunk())
    dispatch(getHospitalDoctorRequestsThunk()) // CHANGED: pending + rejected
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
    if (!(await confirmAction(`Remove ${doctor.name} from this hospital?`))) return // CHANGED: themed dialog

    const response = await dispatch(removeHospitalDoctorThunk(doctor.id))

    if (removeHospitalDoctorThunk.rejected.match(response)) {
      toast.error(response.payload?.message ?? "Could not remove the doctor.")
    }
  }

  // CHANGED: pending -> cancel, rejected -> clear (same DELETE route)
  const cancelRequest = async (request: HospitalDoctorRequest) => {
    const text = request.status === "pending" ? `Cancel the request for ${request.name}?` : `Remove ${request.name} from requests?`
    if (!(await confirmAction(text))) return // CHANGED: themed dialog

    const response = await dispatch(removeHospitalDoctorThunk(request.id))
    if (removeHospitalDoctorThunk.rejected.match(response)) {
      toast.error(response.payload?.message ?? "Could not cancel the request.")
    }
  }

  // CHANGED: rejected -> send again
  const resendRequest = async (request: HospitalDoctorRequest) => {
    const response = await dispatch(addHospitalDoctorThunk(request.id))
    if (addHospitalDoctorThunk.rejected.match(response)) {
      toast.error(response.payload?.message ?? "Could not resend the request.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Doctors</h1>
          <p className="text-sm text-hospital-muted">Admin-approved doctors of your hospital.</p> {/* CHANGED */}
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

      {/* CHANGED: requests waiting for admin / rejected */}
      {doctorRequests.length > 0 && (
        <HospitalDoctorRequests requests={doctorRequests} busyId={busyId} onCancel={cancelRequest} onResend={resendRequest} />
      )}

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
