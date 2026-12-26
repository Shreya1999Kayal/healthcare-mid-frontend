import { Plus, Search, X } from "lucide-react"
import { toast } from "sonner"
import { hospitalCardClass, hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { filterHospitalDoctors, getDoctorInitials } from "../../services/helper/hospitalHelper/hospitalDoctor.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { addHospitalDoctorThunk, closePicker, setPickerSearch } from "../../store/slice/hospitalDoctor.slice"
import type { HospitalDoctor } from "../../types/type/hospitalType/HospitalDoctor.type"

// CHANGED: new file - "Add doctor" card, lists only admin-verified doctors (replaces HospitalDoctorForm)
const VerifiedDoctorPicker = () => {
  const dispatch = useAppDispatch()
  const { verifiedDoctors, isPickerLoading, pickerSearch, busyId } = useAppSelector((state) => state.hospitalDoctor)

  const shownDoctors = filterHospitalDoctors(verifiedDoctors, pickerSearch)

  const addDoctor = async (doctor: HospitalDoctor) => {
    const response = await dispatch(addHospitalDoctorThunk(doctor.id))

    if (addHospitalDoctorThunk.rejected.match(response)) {
      toast.error(response.payload?.message ?? "Could not send the request.") // CHANGED: e.g. already waiting (409)
    }
  }

  return (
    <section className={`${hospitalCardClass} flex flex-col gap-4`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-hospital-navy">Add a verified doctor</h2>
          <p className="text-xs text-hospital-muted">Only admin-verified doctors are shown. Admin approves each request.</p> {/* CHANGED */}
        </div>
        <button
          type="button"
          onClick={() => dispatch(closePicker())}
          aria-label="Close"
          className="rounded-md p-1.5 text-hospital-muted hover:bg-hospital-bg"
        >
          <X size={18} />
        </button>
      </div>

      <div className="relative w-full sm:w-72">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-hospital-muted" />
        <input
          value={pickerSearch}
          onChange={(e) => dispatch(setPickerSearch(e.target.value))}
          placeholder="Search name, doctor ID or specialisation"
          aria-label="Search verified doctors"
          className={`${hospitalFieldClass} w-full pl-9`}
        />
      </div>

      {isPickerLoading ? (
        <p className="text-center text-sm text-hospital-muted">Loading doctors...</p>
      ) : verifiedDoctors.length === 0 ? (
        <p className="text-center text-sm text-hospital-muted">No verified doctor available to add.</p>
      ) : shownDoctors.length === 0 ? (
        <p className="text-center text-sm text-hospital-muted">No doctors match your search.</p>
      ) : (
        <ul className="flex max-h-96 flex-col gap-2 overflow-y-auto">
          {shownDoctors.map((doctor) => (
            <li
              key={doctor.id}
              className="flex items-center justify-between gap-3 rounded-md border border-hospital-border px-3 py-2"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-hospital-bg-soft text-xs font-bold text-hospital-primary-dark">
                  {getDoctorInitials(doctor.name)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-hospital-navy">{doctor.name}</p>
                  <p className="text-xs text-hospital-muted">
                    {doctor.doctorCode} · {doctor.specialisation} · {doctor.experience} yrs
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => addDoctor(doctor)}
                disabled={busyId === doctor.id}
                className="flex items-center gap-1 rounded-md bg-hospital-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-hospital-primary-dark disabled:opacity-50"
              >
                <Plus size={14} /> Send request {/* CHANGED: was "Add" - it is a request now */}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default VerifiedDoctorPicker
