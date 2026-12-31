import { useEffect } from "react"
import {
  adminCellClass,
  adminDoctorQueueStyles,
  adminRowClass,
} from "../../constants/adminConstants/adminManagement.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { getAdminDoctorSectionThunk } from "../../store/slice/adminDoctorDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import AdminDoctorSection from "./AdminDoctorSection"
import AdminStatusBadge from "./AdminStatusBadge"
import AdminTable from "./AdminTable"

// CHANGED: new file, today's patients + past visits that have notes
const AdminDoctorConsultationsTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { todayConsultations, pastConsultations } = useAppSelector((state) => state.adminDoctorDetails)

  useEffect(() => {
    dispatch(getAdminDoctorSectionThunk({ userId, section: "consultations/today" }))
    dispatch(getAdminDoctorSectionThunk({ userId, section: "consultations/past" }))
  }, [dispatch, userId])

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-bold text-admin-text">Today's patients</h2>
      <AdminDoctorSection
        section="consultations/today"
        isEmpty={todayConsultations.length === 0}
        emptyText="No patients to see today."
      >
        <AdminTable headers={["Patient", "Time", "Chamber", "Reason", "Status"]} isEmpty={false}>
          {todayConsultations.map((item) => (
            <tr key={item.id} className={adminRowClass}>
              <td className={`${adminCellClass} font-semibold text-admin-text`}>{item.patientName}</td>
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

      <h2 className="text-lg font-bold text-admin-text">Past consultations</h2>
      <AdminDoctorSection
        section="consultations/past"
        isEmpty={pastConsultations.length === 0}
        emptyText="No past consultations yet."
      >
        <AdminTable
          headers={["Patient", "Date", "Chamber", "Symptoms", "Diagnosis", "Tests", "Follow-up"]}
          isEmpty={false}
        >
          {pastConsultations.map((item) => (
            <tr key={item.id} className={adminRowClass}>
              <td className={`${adminCellClass} font-semibold text-admin-text`}>{item.patientName}</td>
              <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(item.date)}</td>
              <td className={`${adminCellClass} text-admin-text`}>{item.chamberName}</td>
              <td className={`${adminCellClass} text-admin-text`}>{item.symptoms}</td>
              <td className={`${adminCellClass} text-admin-text`}>{item.diagnosis || "—"}</td>
              <td className={`${adminCellClass} text-admin-text`}>{item.testsAdvised.join(", ") || "—"}</td>
              <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(item.followUpDate)}</td>
            </tr>
          ))}
        </AdminTable>
      </AdminDoctorSection>
    </div>
  )
}

export default AdminDoctorConsultationsTab
