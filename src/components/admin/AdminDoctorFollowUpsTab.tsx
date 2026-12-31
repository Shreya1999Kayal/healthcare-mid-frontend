import { useEffect } from "react"
import {
  adminCellClass,
  adminDoctorFollowUpStyles,
  adminRowClass,
} from "../../constants/adminConstants/adminManagement.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { getAdminDoctorSectionThunk } from "../../store/slice/adminDoctorDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import AdminDoctorSection from "./AdminDoctorSection"
import AdminStatusBadge from "./AdminStatusBadge"
import AdminTable from "./AdminTable"

// CHANGED: new file, follow-ups set by this doctor
const AdminDoctorFollowUpsTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { followUps } = useAppSelector((state) => state.adminDoctorDetails)

  useEffect(() => {
    dispatch(getAdminDoctorSectionThunk({ userId, section: "follow-ups" }))
  }, [dispatch, userId])

  // API sends two lists joined together -> sort by due date here
  const rows = [...followUps].sort((a, b) => (a.dueDate > b.dueDate ? 1 : -1))

  return (
    <AdminDoctorSection section="follow-ups" isEmpty={rows.length === 0} emptyText="No follow-ups yet.">
      <AdminTable headers={["Patient", "Due date", "Reason", "Last visit", "Chamber", "Status"]} isEmpty={false}>
        {rows.map((item) => (
          <tr key={item.id} className={adminRowClass}>
            <td className={`${adminCellClass} font-semibold text-admin-text`}>{item.patient}</td>
            <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(item.dueDate)}</td>
            <td className={`${adminCellClass} text-admin-text`}>{item.reason || "—"}</td>
            <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(item.lastVisit)}</td>
            <td className={`${adminCellClass} text-admin-text`}>{item.chamberName}</td>
            <td className={adminCellClass}>
              <AdminStatusBadge style={adminDoctorFollowUpStyles[item.status]} />
            </td>
          </tr>
        ))}
      </AdminTable>
    </AdminDoctorSection>
  )
}

export default AdminDoctorFollowUpsTab
