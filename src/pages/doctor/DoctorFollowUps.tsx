import { useEffect } from "react"
import { useOutletContext } from "react-router-dom"
import { toast } from "sonner"
import { CalendarCheck, CalendarDays, CircleAlert } from "lucide-react"
import DoctorEmptyState from "../../components/doctor/DoctorEmptyState"
import DoctorTabs from "../../components/doctor/DoctorTabs"
import FollowUpCard from "../../components/doctor/FollowUpCard"
import SummaryCard from "../../components/doctor/SummaryCard"
import { followUpTabs } from "../../constants/doctorConstants/doctorFollowUps.constants" // CHANGED: no mock list
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { filterByChamber } from "../../services/helper/doctorHelper/doctorDashboard.helper"
import { matchesFollowUpFilter, sortByDueDate } from "../../services/helper/doctorHelper/doctorFollowUps.helper"
import {
  cancelFollowUpEdit,
  doneFollowUpThunk,
  getDoctorFollowUpsThunk,
  remindFollowUpThunk,
  rescheduleFollowUpThunk,
  setFollowUpFilter,
  setFollowUpNewDate,
  startFollowUpEdit,
} from "../../store/slice/doctorFollowUp.slice"
import type { DoctorOutletContext } from "../../types/interface/doctorInterface/DoctorDashboard.interface"
import type { FollowUpFilter } from "../../types/type/doctorType/DoctorFollowUps.type"

// CHANGED: real follow-ups from the API, no mock data and no useState
const DoctorFollowUps = () => {
  const { chamberId } = useOutletContext<DoctorOutletContext>()

  const dispatch = useAppDispatch()
  const { followUps, today, filter, editingId, newDate, isLoading, isSaving, error } = useAppSelector(
    (state) => state.doctorFollowUp,
  )

  // CHANGED: load once
  useEffect(() => {
    dispatch(getDoctorFollowUpsThunk())
  }, [dispatch])

  const chamberFollowUps = filterByChamber(followUps, chamberId)
  const visibleFollowUps = sortByDueDate(
    chamberFollowUps.filter((followUp) => matchesFollowUpFilter(followUp, filter, today)),
  )
  const countOf = (id: FollowUpFilter) =>
    chamberFollowUps.filter((followUp) => matchesFollowUpFilter(followUp, id, today)).length
  const tabs = followUpTabs.map((tab) => ({ ...tab, count: countOf(tab.id) }))

  // CHANGED: each button calls the API, toast shows the server message
  const handleRemind = async (id: string) => {
    const response = await dispatch(remindFollowUpThunk(id))
    if (remindFollowUpThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not send the reminder.")
    }
  }

  const handleSaveDate = async (id: string) => {
    const response = await dispatch(rescheduleFollowUpThunk({ id, dueDate: newDate }))
    if (rescheduleFollowUpThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not reschedule.")
    }
  }

  const handleDone = async (id: string) => {
    const response = await dispatch(doneFollowUpThunk(id))
    if (doneFollowUpThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not mark as done.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Follow-ups</h1>
        <p className="text-sm text-doctor-muted">Patients you asked to come back.</p>
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard label="Due today" value={countOf("today")} hint="Should visit today" icon={CalendarCheck} />
        <SummaryCard label="This week" value={countOf("week")} hint="Next 7 days" icon={CalendarDays} />
        <SummaryCard label="Overdue" value={countOf("overdue")} hint="Missed the date" icon={CircleAlert} />
      </div>

      <DoctorTabs options={tabs} value={filter} onChange={(value) => dispatch(setFollowUpFilter(value))} />

      {isLoading ? (
        <p className="text-sm text-doctor-muted">Loading follow-ups...</p>
      ) : visibleFollowUps.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleFollowUps.map((followUp) => (
            <FollowUpCard
              key={followUp.id}
              followUp={followUp}
              today={today}
              isEditing={editingId === followUp.id}
              newDate={newDate}
              isSaving={isSaving}
              onRemind={handleRemind}
              onStartEdit={(id, dueDate) => dispatch(startFollowUpEdit({ id, dueDate }))}
              onDateChange={(date) => dispatch(setFollowUpNewDate(date))}
              onSaveDate={handleSaveDate}
              onCancelEdit={() => dispatch(cancelFollowUpEdit())}
              onDone={handleDone}
            />
          ))}
        </div>
      ) : (
        <DoctorEmptyState
          title="Nothing here"
          message="Follow-ups show up after you set a follow-up date in a consultation or prescription." // CHANGED
        />
      )}
    </div>
  )
}

export default DoctorFollowUps