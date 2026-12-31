import { useEffect } from "react"
import {
  adminCellClass,
  adminDoctorQueueStyles,
  adminRowClass,
} from "../../constants/adminConstants/adminManagement.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getAdminDoctorSectionThunk } from "../../store/slice/adminDoctorDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import AdminDoctorSection from "./AdminDoctorSection"
import AdminStatusBadge from "./AdminStatusBadge"
import AdminTable from "./AdminTable"

// CHANGED: new file, today's queue only (same as the doctor's Queue page)
const AdminDoctorQueueTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { queue, avgMinutes } = useAppSelector((state) => state.adminDoctorDetails)

  useEffect(() => {
    dispatch(getAdminDoctorSectionThunk({ userId, section: "queue" }))
  }, [dispatch, userId])

  return (
    <AdminDoctorSection section="queue" isEmpty={queue.length === 0} emptyText="No patients in today's queue.">
      <p className="text-sm text-admin-muted">
        {queue.length} patients today · about {avgMinutes} minutes each
      </p>
      <AdminTable headers={["Token", "Patient", "Time", "Chamber", "Reason", "Status"]} isEmpty={false}>
        {queue.map((item) => (
          <tr key={item.id} className={adminRowClass}>
            <td className={`${adminCellClass} font-bold text-admin-text`}>{item.token}</td>
            <td className={adminCellClass}>
              <p className="font-semibold text-admin-text">{item.patientName}</p>
              <p className="text-xs text-admin-muted">{item.patientEmail}</p>
            </td>
            <td className={`${adminCellClass} text-admin-text`}>{item.time}</td>
            <td className={`${adminCellClass} text-admin-text`}>{item.chamberName}</td>
            <td className={`${adminCellClass} text-admin-text`}>{item.reason || "—"}</td>
            <td className={adminCellClass}>
              <AdminStatusBadge style={adminDoctorQueueStyles[item.status]} />
            </td>
          </tr>
        ))}
      </AdminTable>
    </AdminDoctorSection>
  )
}

export default AdminDoctorQueueTab
