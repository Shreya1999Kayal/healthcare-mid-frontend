import { useEffect } from "react"
import { adminCellClass, adminRowClass } from "../../constants/adminConstants/adminManagement.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { getAdminDoctorSectionThunk } from "../../store/slice/adminDoctorDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import AdminDoctorSection from "./AdminDoctorSection"
import AdminTable from "./AdminTable"

// CHANGED: new file, prescriptions written by this doctor
const AdminDoctorPrescriptionsTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { prescriptions } = useAppSelector((state) => state.adminDoctorDetails)

  useEffect(() => {
    dispatch(getAdminDoctorSectionThunk({ userId, section: "prescriptions" }))
  }, [dispatch, userId])

  return (
    <AdminDoctorSection section="prescriptions" isEmpty={prescriptions.length === 0} emptyText="No prescriptions yet.">
      <AdminTable
        headers={["Patient", "Visit date", "Chamber", "Diagnosis", "Medicines", "Advice", "Follow-up"]}
        isEmpty={false}
      >
        {prescriptions.map((item) => (
          <tr key={item.id} className={adminRowClass}>
            <td className={`${adminCellClass} font-semibold text-admin-text`}>
              {item.patient ? item.patient.name : "Patient removed"}
            </td>
            <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(item.visitDate)}</td>
            <td className={`${adminCellClass} text-admin-text`}>{item.chamber ? item.chamber.name : "—"}</td>
            <td className={`${adminCellClass} text-admin-text`}>{item.diagnosis}</td>
            <td className={`${adminCellClass} text-admin-text`}>
              {item.medicines.length === 0 && "—"}
              {item.medicines.map((medicine, index) => (
                <p key={index}>
                  {medicine.name} {medicine.dose}
                  <span className="text-xs text-admin-muted">
                    {" "}
                    · {medicine.timing} · {medicine.days} days
                  </span>
                </p>
              ))}
            </td>
            <td className={`${adminCellClass} text-admin-text`}>{item.advice || "—"}</td>
            <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(item.followUpDate)}</td>
          </tr>
        ))}
      </AdminTable>
    </AdminDoctorSection>
  )
}

export default AdminDoctorPrescriptionsTab
