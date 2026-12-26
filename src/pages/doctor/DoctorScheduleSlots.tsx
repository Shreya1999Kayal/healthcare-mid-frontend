import { useEffect } from "react"
import { useOutletContext, useSearchParams } from "react-router-dom"
import { toast } from "sonner" // CHANGED: error is seen even when scrolled down
import LeaveManager from "../../components/doctor/LeaveManager"
import SlotPreview from "../../components/doctor/SlotPreview"
import SpecialScheduleManager from "../../components/doctor/SpecialScheduleManager"
import WeeklyScheduleForm from "../../components/doctor/WeeklyScheduleForm"
import { ALL_CHAMBERS, doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants" // CHANGED: mock doctorChambers / doctorAppointments removed
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  addDoctorLeaveThunk,
  addDoctorSpecialThunk,
  getDoctorScheduleThunk,
  getDoctorSlotsThunk,
  removeDoctorLeaveThunk,
  removeDoctorSpecialThunk,
  resetScheduleForms,
  saveDoctorScheduleThunk,
  setLeaveField,
  setPreviewDate,
  setScheduleError,
  setScheduleField,
  setSpecialField,
  toggleScheduleDay,
} from "../../store/slice/doctor.slice" // CHANGED
import { toDashboardChambers } from "../../services/helper/doctorHelper/doctorChambers.helper" // CHANGED
import { getLeaveFormError, getScheduleFormError, getSpecialFormError } from "../../services/helper/doctorHelper/doctorSchedule.helper" // CHANGED
import type { DoctorOutletContext } from "../../types/interface/doctorInterface/DoctorDashboard.interface"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const DoctorScheduleSlots = () => {
  const { chamberId } = useOutletContext<DoctorOutletContext>()
  const dispatch = useAppDispatch()
  const [searchParams, setSearchParams] = useSearchParams()

  // CHANGED: everything from Redux (API), no mock constants and no useState
  const {
    chambers,
    isChambersLoading,
    schedule,
    leaves,
    specials,
    slotPreview,
    previewDate,
    scheduleForm,
    leaveForm,
    specialForm,
    isScheduleLoading,
    isScheduleSaving,
    isSlotsLoading,
    scheduleError,
    scheduleMessage,
  } = useAppSelector((state) => state.doctor)

  // ?chamber=<id> picks the chamber when the topbar shows "All chambers"; else the first real chamber
  const chamberParam = searchParams.get("chamber")
  const pickedChamber = chambers.some((chamber) => chamber.id === chamberParam) ? chamberParam! : (chambers[0]?.id ?? "")
  const activeChamberId = chamberId === ALL_CHAMBERS ? pickedChamber : chamberId
  const activeChamber = chambers.find((chamber) => chamber.id === activeChamberId)

  // CHANGED: new chamber -> empty forms + load its schedule, leaves, specials
  useEffect(() => {
    if (!activeChamberId) return
    dispatch(resetScheduleForms(activeChamberId))
    dispatch(getDoctorScheduleThunk(activeChamberId))
  }, [dispatch, activeChamberId])

  // CHANGED: slots reload when chamber, date, schedule, leaves, specials or bookings switch change
  useEffect(() => {
    if (!activeChamberId) return
    dispatch(getDoctorSlotsThunk({ chamberId: activeChamberId, date: previewDate }))
  }, [dispatch, activeChamberId, previewDate, schedule, leaves, specials, activeChamber?.available])

  // CHANGED: check on the frontend first, then call the API
  const saveSchedule = () => {
    const error = getScheduleFormError(scheduleForm)
    if (error) {
      dispatch(setScheduleError(error))
      return
    }
    dispatch(saveDoctorScheduleThunk({ chamberId: activeChamberId, data: scheduleForm }))
  }

  // CHANGED: patients already booked -> ask first, then send again with cancelBookings
  const addLeave = async () => {
    const error = getLeaveFormError(leaveForm)
    if (error) {
      dispatch(setScheduleError(error))
      return
    }

    const response = await dispatch(addDoctorLeaveThunk(leaveForm))
    if (!addDoctorLeaveThunk.rejected.match(response)) return

    const data = response.payload?.data as { bookedCount?: number } | undefined
    if (!data?.bookedCount) {
      toast.error(response.payload?.message ?? "Could not block the dates.") // CHANGED: e.g. special day clash
      return
    }

    const isSure = await confirmAction( // CHANGED: themed dialog
      `Patients booked on these dates: ${data.bookedCount}. Cancel their bookings and refund paid ones?`,
    )
    if (isSure) dispatch(addDoctorLeaveThunk({ ...leaveForm, cancelBookings: true }))
  }

  const removeLeave = async (id: string) => { // CHANGED: async, waits for the answer
    if (!(await confirmAction("Remove this leave?"))) return // CHANGED: themed dialog
    dispatch(removeDoctorLeaveThunk(id))
  }

  const addSpecial = async () => { // CHANGED: async, waits for the API answer
    const error = getSpecialFormError(specialForm, schedule) // CHANGED: + schedule (saved hours, not the unsaved form)
    if (error) {
      dispatch(setScheduleError(error))
      toast.error(error) // CHANGED: the red message is at the top of the page, so it can't be seen from this form
      return
    }

    const response = await dispatch(addDoctorSpecialThunk({ ...specialForm, chamberId: activeChamberId }))
    if (addDoctorSpecialThunk.rejected.match(response)) {
      toast.error(response.payload?.message ?? "Could not add the special day.") // CHANGED: e.g. leave clash
    }
  }

  const removeSpecial = async (id: string) => { // CHANGED: async, waits for the answer
    if (!(await confirmAction("Remove this special day?"))) return // CHANGED: themed dialog
    dispatch(removeDoctorSpecialThunk(id))
  }

  // CHANGED: no chamber yet -> nothing to schedule
  if (isChambersLoading && chambers.length === 0) {
    return <p className="text-sm text-doctor-muted">Loading chambers...</p>
  }

  if (chambers.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Schedule and slots</h1>
        <p className="rounded-md bg-doctor-bg px-4 py-3 text-sm text-doctor-muted">
          Add a chamber first, then set its weekly schedule here.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Schedule and slots</h1>
          <p className="text-sm text-doctor-muted">{activeChamber ? activeChamber.name : "Unknown chamber"}</p>
        </div>

        {chamberId === ALL_CHAMBERS && (
          <select
            value={activeChamberId}
            onChange={(e) => setSearchParams({ chamber: e.target.value }, { replace: true })}
            aria-label="Choose chamber to edit"
            className={doctorFieldClass}
          >
            {chambers.map((chamber) => (
              <option key={chamber.id} value={chamber.id}>
                {chamber.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {scheduleMessage && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {scheduleMessage}
        </p>
      )}
      {scheduleError && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">
          {scheduleError}
        </p>
      )}

      {isScheduleLoading ? (
        <p className="text-sm text-doctor-muted">Loading schedule...</p>
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-2">
            {/* CHANGED: form shows even with no schedule, so the first one can be added */}
            <WeeklyScheduleForm
              form={scheduleForm}
              isNew={schedule === null}
              isSaving={isScheduleSaving}
              onToggleDay={(day) => dispatch(toggleScheduleDay(day))}
              onChange={(field) => dispatch(setScheduleField(field))}
              onSubmit={saveSchedule}
            />
            <SlotPreview
              preview={slotPreview}
              date={previewDate}
              isLoading={isSlotsLoading}
              onDateChange={(date) => dispatch(setPreviewDate(date))}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <LeaveManager
              leaves={leaves}
              chambers={toDashboardChambers(chambers)}
              form={leaveForm}
              isSaving={isScheduleSaving}
              onChange={(field) => dispatch(setLeaveField(field))}
              onSubmit={addLeave}
              onRemove={removeLeave}
            />
            <SpecialScheduleManager
              specials={specials}
              form={specialForm}
              isSaving={isScheduleSaving}
              onChange={(field) => dispatch(setSpecialField(field))}
              onSubmit={addSpecial}
              onRemove={removeSpecial}
            />
          </div>
        </>
      )}
    </div>
  )
}

export default DoctorScheduleSlots