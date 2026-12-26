import { toast } from "sonner"
import AdminStatusBadge from "./AdminStatusBadge"
import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import {
  adminDangerButtonClass,
  adminHospitalDoctorStatusStyles,
  adminOutlineButtonClass,
  adminSuccessButtonClass,
} from "../../constants/adminConstants/adminManagement.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  approveAdminHospitalDoctorThunk,
  closeRejectBox,
  openRejectBox,
  rejectAdminHospitalDoctorThunk,
  setRejectReason,
} from "../../store/slice/adminHospitalDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { HospitalDoctorRequest } from "../../types/type/hospitalType/HospitalDoctor.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// CHANGED: new file. Doctors tab - pending requests (approve / reject) on top, then approved + rejected
const AdminHospitalDoctorsTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { doctorLinks, reject, busyId } = useAppSelector((state) => state.adminHospitalDetails)

  const pending = doctorLinks.filter((item) => item.status === "pending")
  const others = doctorLinks.filter((item) => item.status !== "pending")

  const approve = async (item: HospitalDoctorRequest) => {
    if (!(await confirmAction(`Approve ${item.name} for this hospital?`, "Yes, approve", false))) return // CHANGED: themed dialog

    const response = await dispatch(approveAdminHospitalDoctorThunk({ userId, id: item.linkId }))
    if (approveAdminHospitalDoctorThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not approve the doctor.")
    }
  }

  const sendReject = async (item: HospitalDoctorRequest) => {
    // same rule as the backend rejectSchema
    if (reject.reason.trim().length < 10) {
      toast.error("Write at least 10 characters")
      return
    }

    const response = await dispatch(rejectAdminHospitalDoctorThunk({ userId, id: item.linkId, reason: reject.reason.trim() }))
    if (rejectAdminHospitalDoctorThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not reject the request.")
    }
  }

  // one doctor row (used in both lists)
  const renderRow = (item: HospitalDoctorRequest) => (
    <li key={item.linkId} className="flex flex-col gap-2 rounded-md border border-admin-border px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-admin-text">{item.name}</p>
          <p className="text-xs text-admin-muted">
            {item.doctorCode} · {item.specialisation} · {item.qualification} · {item.experience} yrs
          </p>
          <p className="text-xs text-admin-muted">
            {item.email} · {item.phone} · requested {new Date(item.requestedOn).toLocaleDateString("en-IN")}
          </p>
          {item.status === "rejected" && item.rejectReason && (
            <p className="mt-1 text-xs text-red-600">Reason: {item.rejectReason}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <AdminStatusBadge style={adminHospitalDoctorStatusStyles[item.status]} />
          {item.status === "pending" && reject.id !== item.linkId && (
            <>
              <button
                type="button"
                onClick={() => approve(item)}
                disabled={busyId === item.linkId}
                className={`${adminSuccessButtonClass} disabled:opacity-50`}
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => dispatch(openRejectBox(item.linkId))}
                disabled={busyId === item.linkId}
                className={`${adminDangerButtonClass} disabled:opacity-50`}
              >
                Reject
              </button>
            </>
          )}
        </div>
      </div>

      {/* reason box under the row (Redux, no useState) */}
      {reject.id === item.linkId && (
        <div className="flex flex-col gap-2">
          <textarea
            value={reject.reason}
            onChange={(e) => dispatch(setRejectReason(e.target.value))}
            rows={2}
            placeholder="Why is this request rejected? (at least 10 characters)"
            aria-label="Reject reason"
            className="rounded-md border border-admin-border bg-admin-card px-3 py-2 text-sm text-admin-text outline-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => sendReject(item)}
              disabled={busyId === item.linkId}
              className={`${adminDangerButtonClass} disabled:opacity-50`}
            >
              Send reject
            </button>
            <button type="button" onClick={() => dispatch(closeRejectBox())} className={adminOutlineButtonClass}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </li>
  )

  return (
    <div className="flex flex-col gap-4">
      <section className={`${adminCardClass} flex flex-col gap-3`}>
        <h2 className="text-lg font-bold text-admin-text">Requests waiting ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-admin-muted">No pending doctor request.</p>
        ) : (
          <ul className="flex flex-col gap-2">{pending.map(renderRow)}</ul>
        )}
      </section>

      <section className={`${adminCardClass} flex flex-col gap-3`}>
        <h2 className="text-lg font-bold text-admin-text">Doctors of this hospital</h2>
        {others.length === 0 ? (
          <p className="text-sm text-admin-muted">No doctor yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">{others.map(renderRow)}</ul>
        )}
      </section>
    </div>
  )
}

export default AdminHospitalDoctorsTab
