import AdminTable from "./AdminTable" // same folder
import { adminCellClass, adminRowClass } from "../../constants/adminConstants/adminManagement.constants"
import { useAppSelector } from "../../hooks/useRedux"

// CHANGED: new file. Read-only list (chambers are already loaded by AdminDoctorDetails)
const AdminDoctorChambersTab = () => {
  const { chambers } = useAppSelector((state) => state.adminDoctorDetails)

  return (
    <AdminTable headers={["Chamber", "Type", "Address", "Phone", "Room", "Fee", "Bookings"]} isEmpty={chambers.length === 0}>
      {chambers.map((chamber) => (
        <tr key={chamber.id} className={adminRowClass}>
          <td className={`${adminCellClass} font-semibold text-admin-text`}>{chamber.name}</td>
          <td className={`${adminCellClass} capitalize text-admin-text`}>{chamber.chamberType}</td>
          <td className={`${adminCellClass} text-admin-text`}>
            {chamber.address}, {chamber.city} - {chamber.pincode}
          </td>
          <td className={`${adminCellClass} text-admin-text`}>{chamber.phone || "—"}</td>
          <td className={`${adminCellClass} text-admin-text`}>{chamber.room || "—"}</td>
          <td className={`${adminCellClass} text-admin-text`}>₹{chamber.fee}</td>
          <td className={`${adminCellClass} text-admin-text`}>{chamber.available ? "Open" : "Closed"}</td>
        </tr>
      ))}
    </AdminTable>
  )
}

export default AdminDoctorChambersTab
