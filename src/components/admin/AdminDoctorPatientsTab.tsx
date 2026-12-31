import { useEffect } from "react"
import { adminCellClass, adminRowClass } from "../../constants/adminConstants/adminManagement.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { getAdminDoctorSectionThunk } from "../../store/slice/adminDoctorDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import AdminDoctorSection from "./AdminDoctorSection"
import AdminTable from "./AdminTable"

// CHANGED: new file, patients who booked this doctor
const AdminDoctorPatientsTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { patients } = useAppSelector((state) => state.adminDoctorDetails)

  useEffect(() => {
    dispatch(getAdminDoctorSectionThunk({ userId, section: "patients" }))
  }, [dispatch, userId])

  return (
    <AdminDoctorSection section="patients" isEmpty={patients.length === 0} emptyText="No patients yet.">
      <AdminTable
        headers={["Patient", "Age", "Gender", "Blood group", "Phone", "Chambers", "Last visit", "Next visit", "Bookings"]}
        isEmpty={false}
      >
        {patients.map((patient) => (
          <tr key={patient.id} className={adminRowClass}>
            <td className={adminCellClass}>
              <p className="font-semibold text-admin-text">{patient.name}</p>
              <p className="text-xs text-admin-muted">{patient.email}</p>
            </td>
            <td className={`${adminCellClass} text-admin-text`}>{patient.age ?? "—"}</td>
            <td className={`${adminCellClass} text-admin-text`}>{patient.gender || "—"}</td>
            <td className={`${adminCellClass} text-admin-text`}>{patient.bloodGroup || "—"}</td>
            <td className={`${adminCellClass} text-admin-text`}>{patient.phone || "—"}</td>
            <td className={`${adminCellClass} text-admin-text`}>
              {patient.chambers.map((chamber) => chamber.name).join(", ") || "—"}
            </td>
            <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(patient.lastVisit)}</td>
            <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(patient.nextVisit)}</td>
            <td className={`${adminCellClass} text-admin-text`}>{patient.appointmentsCount}</td>
          </tr>
        ))}
      </AdminTable>
    </AdminDoctorSection>
  )
}

export default AdminDoctorPatientsTab
