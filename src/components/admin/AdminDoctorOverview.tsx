import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import type { AdminDoctorOverviewProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { AdminDetail } from "../../types/type/adminType/AdminVerification.type"
import AdminDoctorActivity from "./AdminDoctorActivity" // CHANGED: rating, counts, reviews

// CHANGED: new file, same layout as AdminHospitalOverview

// "2026-11-30T10:00:00.000Z" -> "30 Nov 2026"
const showDate = (date: string | null) => formatAdminDate(date ? date.slice(0, 10) : "")

const AdminDoctorOverview = ({ details }: AdminDoctorOverviewProps) => {
  const rows: AdminDetail[] = [
    { label: "Doctor ID", value: details.doctorCode },
    { label: "Registration no.", value: details.registrationNo },
    { label: "Medical council", value: details.medicalCouncil },
    { label: "Specialisation", value: details.specialisation },
    { label: "Sub speciality", value: details.subSpeciality },
    { label: "Qualification", value: details.qualification },
    { label: "Medical college", value: details.medicalCollege },
    { label: "Passout year", value: String(details.passoutYear) },
    { label: "Experience", value: `${details.experience} years` },
    { label: "Current hospital", value: details.currentHospital },
    { label: "Phone", value: details.phone },
    { label: "Gender", value: details.gender },
    { label: "Date of birth", value: details.dateOfBirth },
    { label: "Blood group", value: details.bloodGroup },
    { label: "Address", value: details.address },
    { label: "Consultation type", value: details.consultationType },
    { label: "Languages", value: details.languages.join(", ") },
    { label: "Expertise", value: details.expertise.join(", ") }, // CHANGED: more information
    { label: "Awards", value: details.awards.join(", ") }, // CHANGED
    { label: "Certifications", value: details.certifications.join(", ") }, // CHANGED
    { label: "ID proof type", value: details.idProofType }, // CHANGED
    { label: "Login email", value: details.accountEmail },
    { label: "Account", value: details.isActive ? "Active" : "Inactive" },
    { label: "Submitted on", value: showDate(details.submittedOn) },
    { label: "Approved on", value: showDate(details.approvedOn) },
  ]

  return (
    <div className="flex flex-col gap-6">
      <section className={`${adminCardClass} flex flex-wrap items-center gap-4`}>
        {details.photoUrl ? (
          <img src={details.photoUrl} alt={details.name} className="h-20 w-20 rounded-full object-cover" />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-admin-bg text-xl font-bold text-admin-text">
            {details.name.charAt(0)}
          </div>
        )}
        <p className="flex-1 text-sm text-admin-text">{details.bio || "No bio added yet."}</p>
      </section>

      <AdminDoctorActivity userId={details.userId} /> {/* CHANGED: real stats + average review */}

      <section className={adminCardClass}>
        <h2 className="mb-3 text-lg font-bold text-admin-text">Doctor details</h2>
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

export default AdminDoctorOverview
