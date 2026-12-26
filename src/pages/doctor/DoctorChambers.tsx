import { useEffect } from "react"
import { useOutletContext } from "react-router-dom"
import { Building2, CalendarCheck, CircleCheck, Plus } from "lucide-react"
import ChamberCard from "../../components/doctor/ChamberCard"
import ChamberForm from "../../components/doctor/ChamberForm"
import DoctorEmptyState from "../../components/doctor/DoctorEmptyState"
import SummaryCard from "../../components/doctor/SummaryCard"
import { ALL_CHAMBERS } from "../../constants/doctorConstants/doctorDashboard.constants" // CHANGED: mock doctorAppointments removed
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  closeChamberForm,
  createDoctorChamberThunk,
  deleteDoctorChamberThunk,
  getChamberHospitalsThunk,
  getDoctorChambersThunk, // CHANGED
  openChamberForm,
  setChamberError,
  setChamberField,
  toggleChamberAvailabilityThunk,
  updateDoctorChamberThunk,
} from "../../store/slice/doctor.slice"
import { getDoctorAppointmentsThunk } from "../../store/slice/doctorAppointment.slice" // CHANGED: real bookings
import { getChamberCounts, getChamberFormError, toChamberRequest } from "../../services/helper/doctorHelper/doctorChambers.helper"
import type { DoctorOutletContext } from "../../types/interface/doctorInterface/DoctorDashboard.interface"
import type { ChamberFormValues, DoctorChamber } from "../../types/type/doctorType/DoctorChambers.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const DoctorChambers = () => {
  const { chamberId } = useOutletContext<DoctorOutletContext>()
  const dispatch = useAppDispatch()

  // CHANGED: everything from Redux (API), no mock chamberDetails and no useState
  const {
    chambers,
    hospitalOptions,
    isChambersLoading,
    isChamberSaving,
    chamberError,
    chamberMessage,
    isChamberFormOpen,
    editingChamberId,
    chamberForm,
  } = useAppSelector((state) => state.doctor)
  const { appointments } = useAppSelector((state) => state.doctorAppointment) // CHANGED: for Today / Upcoming

  useEffect(() => {
    dispatch(getDoctorChambersThunk()) // CHANGED: fresh list, so a schedule you just saved shows
    dispatch(getDoctorAppointmentsThunk()) // CHANGED
    dispatch(getChamberHospitalsThunk())
  }, [dispatch])

  // Topbar picker: all chambers or just the chosen one
  const shownChambers = chamberId === ALL_CHAMBERS ? chambers : chambers.filter((chamber) => chamber.id === chamberId)
  const openCount = chambers.filter((chamber) => chamber.available).length
  // CHANGED: appointments from the API
  const todayCount = shownChambers.reduce((sum, chamber) => sum + getChamberCounts(chamber.id, appointments).today, 0)

  const changeField = (name: keyof ChamberFormValues, value: string | boolean) => {
    dispatch(setChamberField({ name, value }))
  }

  // CHANGED: check on the frontend first, then POST (add) or PUT (edit)
  const saveChamber = () => {
    const formError = getChamberFormError(chamberForm)
    if (formError) {
      dispatch(setChamberError(formError))
      return
    }

    const data = toChamberRequest(chamberForm)
    if (editingChamberId) {
      dispatch(updateDoctorChamberThunk({ id: editingChamberId, data }))
    } else {
      dispatch(createDoctorChamberThunk(data))
    }
  }

  const toggleChamber = (chamber: DoctorChamber) => {
    dispatch(toggleChamberAvailabilityThunk({ id: chamber.id, available: !chamber.available }))
  }

  const deleteChamber = async (chamber: DoctorChamber) => { // CHANGED: async, waits for the answer
    if (!(await confirmAction(`Delete ${chamber.name}?`, "Yes, delete"))) return // CHANGED: themed dialog
    dispatch(deleteDoctorChamberThunk(chamber.id))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Chambers</h1>
          <p className="text-sm text-doctor-muted">Hospitals and clinics where you see patients.</p>
        </div>
        {/* CHANGED: add button */}
        {!isChamberFormOpen && (
          <button
            type="button"
            onClick={() => dispatch(openChamberForm(null))}
            className="flex items-center gap-1 rounded-md bg-doctor-primary px-4 py-2 text-sm font-semibold text-white hover:bg-doctor-primary-dark"
          >
            <Plus size={16} /> Add chamber
          </button>
        )}
      </div>

      {chamberMessage && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {chamberMessage}
        </p>
      )}

      {/* Form shows its own error, so the page error is shown only when the form is closed */}
      {chamberError && !isChamberFormOpen && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">
          {chamberError}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard label="Chambers" value={chambers.length} hint="Places you practise" icon={Building2} />
        <SummaryCard label="Taking bookings" value={openCount} hint="Open for new patients" icon={CircleCheck} />
        <SummaryCard label="Appointments today" value={todayCount} hint="In the chosen chamber" icon={CalendarCheck} />
      </div>

      {isChamberFormOpen && (
        <ChamberForm
          form={chamberForm}
          hospitalOptions={hospitalOptions}
          isEditing={editingChamberId !== null}
          isSaving={isChamberSaving}
          error={chamberError}
          onChange={changeField}
          onSubmit={saveChamber}
          onCancel={() => dispatch(closeChamberForm())}
        />
      )}

      {isChambersLoading && chambers.length === 0 && <p className="text-sm text-doctor-muted">Loading chambers...</p>}

      {/* CHANGED: new doctor starts with no chamber */}
      {!isChambersLoading && chambers.length === 0 && !isChamberFormOpen && (
        <DoctorEmptyState
          title="No chamber yet"
          message="Add the hospitals or clinics where you see patients."
          actionLabel="Add chamber"
          onAction={() => dispatch(openChamberForm(null))}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {shownChambers.map((chamber) => (
          <ChamberCard
            key={chamber.id}
            chamber={chamber}
            schedule={chamber.schedule} // CHANGED: from the API
            counts={getChamberCounts(chamber.id, appointments)} // CHANGED: from the API
            isSaving={isChamberSaving}
            onToggle={() => toggleChamber(chamber)}
            onEdit={() => dispatch(openChamberForm(chamber))}
            onDelete={() => deleteChamber(chamber)}
          />
        ))}
      </div>
    </div>
  )
}

export default DoctorChambers
