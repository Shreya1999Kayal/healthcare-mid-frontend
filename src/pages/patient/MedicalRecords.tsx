import { useEffect } from "react"
import { ExternalLink, FileText, Image, Pencil, Trash2, Upload } from "lucide-react"
import PatientRecordForm from "../../components/patient/PatientRecordForm"
import PatientRecordDeleteDialog from "../../components/patient/PatientRecordDeleteDialog" // CHANGED
import {
  patientCardClass,
  patientFieldClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { PATIENT_ALL, patientRecordTypeLabels } from "../../constants/patientConstants/patientCare.constants" // CHANGED: mock removed
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { filterRecords } from "../../services/helper/patientHelper/patientCare.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import {
  closeDeleteRecordDialog,
  deleteRecordThunk,
  getMyRecordsThunk,
  openAddRecordForm,
  openDeleteRecordDialog,
  openEditRecordForm,
  setRecordFromDate,
  setRecordTypeFilter,
} from "../../store/slice/patientMedicalRecord.slice"

// CHANGED: real API, all state in Redux (no useState)
const MedicalRecords = () => {
  const dispatch = useAppDispatch()
  const { records, isLoading, error, typeFilter, fromDate, formMode, message, deleteId } = useAppSelector(
    (state) => state.patientMedicalRecord,
  )

  // CHANGED: load again when the type filter changes (API filters by type)
  useEffect(() => {
    dispatch(getMyRecordsThunk(typeFilter))
  }, [dispatch, typeFilter])

  const shownRecords = filterRecords(records, fromDate)
  const deleting = records.find((record) => record.id === deleteId)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-patient-navy md:text-3xl">Medical records</h1>
          <p className="text-sm text-patient-muted">Upload and keep your reports in one place.</p>
        </div>
        {!formMode && (
          <button type="button" onClick={() => dispatch(openAddRecordForm())} className={patientPrimaryButtonClass}>
            <Upload size={16} /> Upload report
          </button>
        )}
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}

      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}

      {/* CHANGED: same form for add + edit */}
      {formMode && <PatientRecordForm />}

      <div className={`${patientCardClass} flex flex-wrap items-center gap-3`}>
        <select
          value={typeFilter}
          onChange={(e) => dispatch(setRecordTypeFilter(e.target.value))}
          aria-label="Filter by type"
          className={patientFieldClass}
        >
          <option value={PATIENT_ALL}>All types</option>
          {Object.entries(patientRecordTypeLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-patient-navy">
          From
          <input
            type="date"
            value={fromDate}
            onChange={(e) => dispatch(setRecordFromDate(e.target.value))}
            className={patientFieldClass}
          />
        </label>
        {fromDate && (
          <button
            type="button"
            onClick={() => dispatch(setRecordFromDate(""))}
            className="text-sm font-semibold text-patient-primary-dark"
          >
            Clear date
          </button>
        )}
      </div>

      {isLoading ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>Loading records...</p>
      ) : records.length === 0 ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>
          No records yet. Upload your first report.
        </p>
      ) : shownRecords.length === 0 ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>No records here.</p>
      ) : (
        <section className={patientCardClass}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-160 text-left text-sm">
              <thead>
                <tr className="border-b border-patient-border text-xs uppercase tracking-wide text-patient-muted">
                  <th className="py-2 pr-3 font-medium">Report</th>
                  <th className="py-2 pr-3 font-medium">Type</th>
                  <th className="py-2 pr-3 font-medium">Date</th>
                  <th className="py-2 pr-3 font-medium">Doctor / Hospital</th>
                  <th className="py-2 pr-3 font-medium">File</th>
                  <th className="py-2 pr-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {shownRecords.map((record) => (
                  <tr key={record.id} className="border-b border-patient-border/60 align-top last:border-0">
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-patient-navy">{record.title}</p>
                      {record.notes && <p className="text-xs text-patient-muted">{record.notes}</p>}
                    </td>
                    <td className="py-3 pr-3 text-patient-navy">{patientRecordTypeLabels[record.recordType]}</td>
                    <td className="py-3 pr-3 text-patient-navy">{formatPatientDate(record.recordDate)}</td>
                    <td className="py-3 pr-3 text-patient-navy">
                      <p>{record.doctorName || "—"}</p>
                      <p className="text-xs text-patient-muted">{record.hospitalName}</p>
                    </td>
                    <td className="py-3 pr-3">
                      {/* CHANGED: PDF and image both open in a new tab */}
                      <a
                        href={record.file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 font-semibold text-patient-primary-dark hover:underline"
                      >
                        {record.file.isPdf ? <FileText size={16} /> : <Image size={16} />}
                        View
                        <ExternalLink size={14} />
                      </a>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          aria-label="Edit record"
                          onClick={() => dispatch(openEditRecordForm(record))}
                          className="rounded p-1.5 text-patient-primary-dark hover:bg-patient-bg-soft"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete record"
                          onClick={() => dispatch(openDeleteRecordDialog(record.id))}
                          className="rounded p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* CHANGED: delete confirm */}
      {deleting && (
        <PatientRecordDeleteDialog
          record={deleting}
          onConfirm={() => dispatch(deleteRecordThunk(deleting.id))}
          onClose={() => dispatch(closeDeleteRecordDialog())}
        />
      )}
    </div>
  )
}

export default MedicalRecords
