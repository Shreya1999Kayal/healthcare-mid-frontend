import { useEffect } from "react"
import { useOutletContext } from "react-router-dom"
import { Clock, Hourglass, Stethoscope, UserRoundCheck } from "lucide-react"
import { toast } from "sonner" // CHANGED
import QueueBoard from "../../components/doctor/QueueBoard"
import SummaryCard from "../../components/doctor/SummaryCard"
import DoctorEmptyState from "../../components/doctor/DoctorEmptyState"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { QUEUE_REFRESH_MS } from "../../constants/doctorConstants/doctorQueue.constants"
import { filterQueueByChamber, groupByChamber, isInLine } from "../../services/helper/doctorHelper/doctorQueue.helper"
import { getDoctorQueueThunk, updateDoctorQueueThunk } from "../../store/slice/doctorQueue.slice"
import { updateDoctorAppointmentStatusThunk } from "../../store/slice/doctorAppointment.slice" // CHANGED
import type { DoctorOutletContext } from "../../types/interface/doctorInterface/DoctorDashboard.interface"
import type { QueueAction } from "../../types/type/doctorType/DoctorQueue.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const DoctorQueue = () => {
  const { chamberId } = useOutletContext<DoctorOutletContext>()
  const dispatch = useAppDispatch()
  const { queue, avgMinutes, isLoading, updatingId, error } = useAppSelector((state) => state.doctorQueue)
  const { updatingId: savingId } = useAppSelector((state) => state.doctorAppointment) // CHANGED

  // load once, then refresh quietly so new check-ins show up
  useEffect(() => {
    dispatch(getDoctorQueueThunk())
    const timer = setInterval(() => dispatch(getDoctorQueueThunk(true)), QUEUE_REFRESH_MS)
    return () => clearInterval(timer)
  }, [dispatch])

  const visibleQueue = filterQueueByChamber(queue, chamberId)
  const boards = groupByChamber(visibleQueue)
  const waiting = visibleQueue.filter(isInLine).length
  const inside = visibleQueue.filter((item) => item.status === "in-consultation").length
  const done = visibleQueue.filter((item) => item.status === "done").length

  const handleAction = (action: QueueAction, id: string) => {
    dispatch(updateDoctorQueueThunk({ action, id }))
  }

  // CHANGED: same API as the Appointments page, then reload the queue
  const handleNoShow = async (id: string) => {
    if (!(await confirmAction("Mark this patient as no-show? There is no refund and it can't be undone."))) return // CHANGED: themed dialog

    const response = await dispatch(updateDoctorAppointmentStatusThunk({ id, data: { status: "no-show" } }))
    if (updateDoctorAppointmentStatusThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(getDoctorQueueThunk(true))
    } else {
      toast.error(response.payload?.message ?? "Could not mark no-show.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Today's queue</h1>
        <p className="text-sm text-doctor-muted">Tokens follow booking order in each chamber.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Waiting" value={waiting} hint="Checked in or on the way" icon={Hourglass} />
        <SummaryCard label="In consultation" value={inside} hint="With you now" icon={Stethoscope} />
        <SummaryCard label="Done" value={done} hint="Seen today" icon={UserRoundCheck} />
        <SummaryCard label="Average time" value={`${avgMinutes} min`} hint="Per patient" icon={Clock} />
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      {isLoading ? (
        <p className="text-sm text-doctor-muted">Loading queue...</p>
      ) : boards.length === 0 ? (
        <DoctorEmptyState
          title="No patients today"
          message="Confirmed appointments for today will show up here."
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {boards.map((board) => (
            <QueueBoard
              key={board.chamberId}
              chamberId={board.chamberId}
              chamberName={board.chamberName}
              items={board.items}
              avgMinutes={avgMinutes}
              updatingId={updatingId ?? savingId} // CHANGED
              onAction={handleAction}
              onNoShow={handleNoShow} // CHANGED
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default DoctorQueue