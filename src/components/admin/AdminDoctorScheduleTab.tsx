import { useEffect } from "react"
import { adminCardClass, adminFieldClass } from "../../constants/adminConstants/adminDashboard.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getAdminDoctorScheduleThunk, selectChamber } from "../../store/slice/adminDoctorDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"

// CHANGED: new file. Read-only weekly hours + blocked dates + special days of one chamber
// (AdminHospitalTabProps reused: it is just { userId })
const AdminDoctorScheduleTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { chambers, selectedChamberId, scheduleLoading, schedule, leaves, specials } = useAppSelector(
    (state) => state.adminDoctorDetails,
  )

  // first chamber is picked when the tab opens
  useEffect(() => {
    if (!selectedChamberId && chambers.length > 0) {
      dispatch(selectChamber(chambers[0].id))
    }
  }, [dispatch, selectedChamberId, chambers])

  // chamber changed -> load its schedule
  useEffect(() => {
    if (selectedChamberId) {
      dispatch(getAdminDoctorScheduleThunk({ userId, chamberId: selectedChamberId }))
    }
  }, [dispatch, userId, selectedChamberId])

  if (chambers.length === 0) {
    return <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>No chambers, so no schedule yet.</p>
  }

  return (
    <div className="flex flex-col gap-6">
      <div className={adminCardClass}>
        <select
          value={selectedChamberId}
          onChange={(e) => dispatch(selectChamber(e.target.value))}
          aria-label="Chamber"
          className={adminFieldClass}
        >
          {chambers.map((chamber) => (
            <option key={chamber.id} value={chamber.id}>
              {chamber.name}
            </option>
          ))}
        </select>
      </div>

      {scheduleLoading ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading schedule...</p>
      ) : (
        <>
          <section className={adminCardClass}>
            <h2 className="mb-3 text-lg font-bold text-admin-navy">Weekly hours</h2>
            {schedule ? (
              <dl className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg bg-admin-bg px-3 py-2">
                  <dt className="text-xs text-admin-muted">Days</dt>
                  <dd className="text-sm font-semibold text-admin-navy">{schedule.days.join(", ")}</dd>
                </div>
                <div className="rounded-lg bg-admin-bg px-3 py-2">
                  <dt className="text-xs text-admin-muted">Time</dt>
                  <dd className="text-sm font-semibold text-admin-navy">
                    {schedule.start} - {schedule.end}
                  </dd>
                </div>
                <div className="rounded-lg bg-admin-bg px-3 py-2">
                  <dt className="text-xs text-admin-muted">Slot length</dt>
                  <dd className="text-sm font-semibold text-admin-navy">{schedule.slotMinutes} minutes</dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm text-admin-muted">The doctor has not set hours for this chamber yet.</p>
            )}
          </section>

          <section className={adminCardClass}>
            <h2 className="mb-3 text-lg font-bold text-admin-navy">Blocked dates</h2>
            {leaves.length === 0 ? (
              <p className="text-sm text-admin-muted">No upcoming leave.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {leaves.map((leave) => (
                  <li key={leave.id} className="rounded-lg bg-admin-bg px-3 py-2 text-sm text-admin-navy">
                    <span className="font-semibold">
                      {leave.from} to {leave.to}
                    </span>{" "}
                    · {leave.reason} {leave.chamberId === "all" && "(all chambers)"}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={adminCardClass}>
            <h2 className="mb-3 text-lg font-bold text-admin-navy">Special days</h2>
            {specials.length === 0 ? (
              <p className="text-sm text-admin-muted">No special days.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {specials.map((special) => (
                  <li key={special.id} className="rounded-lg bg-admin-bg px-3 py-2 text-sm text-admin-navy">
                    <span className="font-semibold">{special.date}</span> · {special.start} - {special.end} · {special.note}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default AdminDoctorScheduleTab
