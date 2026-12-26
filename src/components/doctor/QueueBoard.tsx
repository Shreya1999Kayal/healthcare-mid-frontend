import { FileText, PhoneCall, SkipForward, UserCheck, UserX } from "lucide-react" // CHANGED: + UserX
import { Link, useParams } from "react-router-dom" // CHANGED
import QueueStatusBadge from "./QueueStatusBadge"
import { doctorCardClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { actionToneClass } from "../../constants/doctorConstants/doctorAppointments.constants"
import { getWaitMinutes, isInLine, sortQueue } from "../../services/helper/doctorHelper/doctorQueue.helper"
import { doctorPath } from "../../services/helper/doctorHelper/doctorDashboard.helper" // CHANGED
import { isSlotPassed } from "../../services/helper/doctorHelper/doctorAppointments.helper" // CHANGED
import { getTodayIso } from "../../services/helper/doctorHelper/doctorSchedule.helper" // CHANGED
import type { QueueBoardProps } from "../../types/interface/doctorInterface/DoctorQueue.interface"

const smallButton =
  "flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"

const QueueBoard = ({ chamberId, chamberName, items, avgMinutes, updatingId, onAction, onNoShow }: QueueBoardProps) => { // CHANGED
  const { id = "" } = useParams() // CHANGED: doctor user id for the link
  const ordered = sortQueue(items)
  const current = items.find((item) => item.status === "in-consultation")
  const inLine = items.filter(isInLine)
  const isCalling = updatingId === chamberId

  return (
    <section className={doctorCardClass}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-doctor-navy">{chamberName}</h2>
          <p className="text-sm text-doctor-muted">
            {inLine.length} waiting · about {inLine.length * avgMinutes} min to clear
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAction("call-next", chamberId)}
          disabled={Boolean(current) || inLine.length === 0 || isCalling} // CHANGED: blocked while someone is inside
          className="flex items-center gap-2 rounded-md bg-doctor-primary px-4 py-2 text-sm font-semibold text-white hover:bg-doctor-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          <PhoneCall size={16} /> {isCalling ? "Please wait..." : "Call next"} {/* CHANGED */}
        </button>
      </div>

      <div className="mb-4 rounded-xl bg-linear-to-br from-doctor-navy to-doctor-primary-dark p-4 text-white">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Now serving</p>
        {current ? (
          <p className="mt-1 text-lg font-bold">
            Token {current.token} · {current.patientName}
          </p>
        ) : (
          <p className="mt-1 text-sm text-white/80">Nobody inside. Press "Call next".</p>
        )}
      </div>

      {ordered.length === 0 ? (
        <p className="text-sm text-doctor-muted">No patients in this queue today.</p>
      ) : (
        <ul className="divide-y divide-doctor-border">
          {ordered.map((item) => {
            const isUpdating = updatingId === item.id

            return (
              <li
                key={item.id}
                className={`flex flex-wrap items-center justify-between gap-3 py-3 ${item.status === "done" ? "opacity-60" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-doctor-bg-soft text-sm font-extrabold text-doctor-primary-dark">
                    {item.token}
                  </span>
                  <div>
                    <p className="font-semibold text-doctor-navy">{item.patientName}</p>
                    <p className="text-xs text-doctor-muted">
                      {item.time}
                      {item.patientEmail && ` · ${item.patientEmail}`}
                      {item.reason && ` · ${item.reason}`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isInLine(item) && (
                    <span className="text-xs font-semibold text-doctor-muted">
                      ~{getWaitMinutes(items, item.id, avgMinutes)} min
                    </span>
                  )}
                  <QueueStatusBadge status={item.status} />

                  {item.status === "waiting" && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => onAction("check-in", item.id)}
                      className={`${smallButton} ${actionToneClass.neutral}`}
                    >
                      <UserCheck size={14} /> Check in
                    </button>
                  )}
                  {isInLine(item) && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => onAction("skip", item.id)}
                      className={`${smallButton} ${actionToneClass.neutral}`}
                    >
                      <SkipForward size={14} /> Skip
                    </button>
                  )}
                  {/* CHANGED: patient still in line after the slot time */}
                  {isInLine(item) && isSlotPassed(getTodayIso(), item.time) && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => onNoShow(item.id)}
                      className={`${smallButton} ${actionToneClass.danger}`}
                    >
                      <UserX size={14} /> No-show
                    </button>
                  )}
                  {/* CHANGED: opens this patient in Consultations instead of finishing without notes */}
                  {item.status === "in-consultation" && (
                    <Link
                      to={`${doctorPath("consultations", id)}?appointment=${item.id}`}
                      className={`${smallButton} no-underline ${actionToneClass.primary}`}
                    >
                      <FileText size={14} /> Write notes
                    </Link>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default QueueBoard