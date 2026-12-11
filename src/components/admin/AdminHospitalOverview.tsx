import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import type { AdminHospitalOverviewProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { AdminDetail } from "../../types/type/adminType/AdminVerification.type"

// CHANGED: new file. Overview tab: hospital profile + login account + documents

// "2026-11-30T10:00:00.000Z" -> "30 Nov 2026"
const showDate = (date: string | null) => formatAdminDate(date ? date.slice(0, 10) : "")

const AdminHospitalOverview = ({ details }: AdminHospitalOverviewProps) => {
  const rows: AdminDetail[] = [
    { label: "Registration no.", value: details.registrationNo },
    { label: "Hospital type", value: details.hospitalType },
    { label: "Ownership", value: details.ownership },
    { label: "Established", value: String(details.establishedYear) },
    { label: "Total beds (registered)", value: String(details.totalBeds) },
    { label: "Contact person", value: details.contactPerson },
    { label: "Hospital email", value: details.email },
    { label: "Phone", value: details.phone },
    { label: "Emergency phone", value: details.emergencyPhone },
    { label: "Address", value: `${details.address}, ${details.city} - ${details.pincode}` },
    { label: "Login email", value: details.accountEmail },
    { label: "Account", value: details.isActive ? "Active" : "Inactive" },
    { label: "Submitted on", value: showDate(details.submittedOn) },
    { label: "Approved on", value: showDate(details.approvedOn) },
  ]

  return (
    <div className="flex flex-col gap-6">
      <section className={adminCardClass}>
        <h2 className="mb-3 text-lg font-bold text-admin-text">Hospital details</h2>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <div key={row.label} className="rounded-lg bg-admin-bg px-3 py-2">
              <dt className="text-xs text-admin-muted">{row.label}</dt>
              <dd className="text-sm font-semibold text-admin-text">{row.value || "—"}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={adminCardClass}>
        <h2 className="mb-3 text-lg font-bold text-admin-text">Documents</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {details.documents.map((document) => (
            <div key={document.key} className="rounded-lg bg-admin-bg px-3 py-2">
              <p className="text-xs text-admin-muted">{document.title}</p>
              {document.url ? (
                <a href={document.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-admin-primary underline">
                  {document.fileName || "Open file"}
                </a>
              ) : (
                <p className="text-sm font-semibold text-admin-text">Not uploaded</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default AdminHospitalOverview
