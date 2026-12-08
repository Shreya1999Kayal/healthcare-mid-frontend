import { useEffect, useState } from "react"
import { FileText, X } from "lucide-react"
import DoctorAvatar from "./DoctorAvatar"
import DoctorTabs from "./DoctorTabs"
import { patientDetailTabs } from "../../constants/doctorConstants/doctorPatients.constants"
import { formatDate, showValue } from "../../services/helper/doctorHelper/doctorPatients.helper"
import type { PatientDetailsModalProps } from "../../types/interface/doctorInterface/DoctorPatients.interface"
import type { PatientDetailTab } from "../../types/type/doctorType/DoctorPatients.type"

const emptyText: Record<PatientDetailTab, string> = {
  visits: "No completed visits yet.",
  prescriptions: "You haven't written a prescription for this patient yet.",
  documents: "No documents uploaded.",
}

const PatientDetailsModal = ({ details, isLoading, error, onClose }: PatientDetailsModalProps) => {
  const [tab, setTab] = useState<PatientDetailTab>("visits")

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [onClose])

  const patient = details?.patient
  const tabs = patientDetailTabs.map((option) => ({ ...option, count: details ? details[option.id].length : 0 }))

  const info = patient
    ? [
        { label: "Age", value: patient.age ? `${patient.age} yrs` : "—" },
        { label: "Gender", value: showValue(patient.gender) },
        { label: "Blood group", value: showValue(patient.bloodGroup) },
        { label: "Appointments", value: `${patient.appointmentsCount} (${patient.upcomingCount} upcoming)` },
      ]
    : []

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-doctor-navy/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Patient details"
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          {patient ? (
            <div className="flex items-center gap-4">
              <DoctorAvatar name={patient.name} image="" className="h-14 w-14" />
              <div>
                <h3 className="text-xl font-bold text-doctor-navy">{patient.name}</h3>
                <p className="text-sm text-doctor-muted">
                  {[patient.phone, patient.email].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
          ) : (
            <h3 className="text-xl font-bold text-doctor-navy">Patient details</h3>
          )}
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1 text-doctor-muted hover:bg-doctor-bg">
            <X size={20} />
          </button>
        </div>

        {isLoading && <p className="mt-6 text-sm text-doctor-muted">Loading patient...</p>}
        {error && <p className="mt-6 rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

        {details && (
          <>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {info.map((item) => (
                <div key={item.label} className="rounded-xl bg-doctor-bg p-3">
                  <p className="text-xs text-doctor-muted">{item.label}</p>
                  <p className="text-sm font-semibold text-doctor-navy">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <DoctorTabs options={tabs} value={tab} onChange={setTab} />
            </div>

            <div className="mt-4">
              {tab === "documents" && !details.shareRecords ? (
                <p className="text-sm text-doctor-muted">This patient has chosen not to share their records.</p>
              ) : (
                details[tab].length === 0 && <p className="text-sm text-doctor-muted">{emptyText[tab]}</p>
              )}

              {tab === "visits" && (
                <ul className="divide-y divide-doctor-border">
                  {details.visits.map((visit) => (
                    <li key={visit.id} className="py-3">
                      <p className="text-sm font-semibold text-doctor-navy">
                        {formatDate(visit.date)} · {visit.time} · {visit.chamberName}
                      </p>
                      <p className="text-xs text-doctor-muted">
                        {visit.reason || "No reason given"}
                        {visit.diagnosis && ` · Diagnosis: ${visit.diagnosis}`}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              {tab === "prescriptions" && (
                <ul className="divide-y divide-doctor-border">
                  {details.prescriptions.map((prescription) => (
                    <li key={prescription.id} className="py-3">
                      <p className="text-sm font-semibold text-doctor-navy">
                        {formatDate(prescription.visitDate)} · {prescription.diagnosis}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {prescription.medicines.map((medicine) => (
                          <span
                            key={`${medicine.name}-${medicine.dose}`}
                            className="rounded-full bg-doctor-bg-soft px-3 py-1 text-xs font-medium text-doctor-primary-dark"
                          >
                            {medicine.name} {medicine.dose} · {medicine.days} days
                          </span>
                        ))}
                      </div>
                      {prescription.followUpDate && (
                        <p className="mt-1 text-xs text-doctor-muted">Follow-up: {formatDate(prescription.followUpDate)}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {tab === "documents" && details.shareRecords && (
                <ul className="flex flex-col gap-2">
                  {details.documents.map((document) => (
                    <li key={document.id}>
                      <a
                        href={document.file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-3 rounded-xl border border-doctor-border p-3 hover:bg-doctor-bg"
                      >
                        <FileText size={20} className="shrink-0 text-doctor-primary-dark" />
                        <div>
                          <p className="text-sm font-semibold text-doctor-navy">{document.title}</p>
                          <p className="text-xs text-doctor-muted">
                            {document.recordType} · {formatDate(document.recordDate)}
                          </p>
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default PatientDetailsModal