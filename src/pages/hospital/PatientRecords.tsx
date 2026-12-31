import { useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { BedDouble, CalendarCheck, CircleCheck, ClipboardList } from "lucide-react"
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import {
  HOSPITAL_BASE_PATH,
  hospitalCardClass,
  hospitalFieldClass,
} from "../../constants/hospitalConstants/hospitalDashboard.constants"
import {
  patientRecordFilters,
  patientRecordStatusStyles,
} from "../../constants/hospitalConstants/hospitalPatientRecord.constants"
import { formatIsoDate } from "../../services/helper/hospitalHelper/hospitalDashboard.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getPatientRecordsThunk,
  setRecordPage,
  setRecordSearch,
  setRecordStatus,
} from "../../store/slice/hospitalPatientRecord.slice"

const headers = ["Patient", "Type", "Problem", "Doctor", "Ward", "Visit date", "Admitted on", "Discharged on", "Status"]
const cellClass = "py-3 pr-3 text-hospital-navy"
const pageButtonClass =
  "rounded-md border border-hospital-border bg-white px-4 py-2 text-sm font-semibold text-hospital-navy hover:bg-hospital-bg disabled:opacity-40"

// "" -> "—"
const showDate = (date: string) => (date ? formatIsoDate(date) : "—")

// CHANGED: new page, read-only history of every treated patient (Redux only, no useState)
const PatientRecords = () => {
  const { id } = useParams()
  const dispatch = useAppDispatch()
  const { isLoading, isError, records, stats, search, status, pagination } = useAppSelector(
    (state) => state.hospitalPatientRecord,
  )
  const { page, limit, totalPages, totalItems } = pagination

  // load again when the page, search or filter changes
  useEffect(() => {
    dispatch(getPatientRecordsThunk({ page, limit, search, status }))
  }, [dispatch, page, limit, search, status])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Patient records</h1>
        <p className="text-sm text-hospital-muted">Every patient admitted, discharged or treated at your hospital.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <HospitalSummaryCard label="Total records" value={stats.total} hint="All patients" icon={ClipboardList} />
        <HospitalSummaryCard label="Admitted now" value={stats.admitted} hint="In a ward" icon={BedDouble} />
        <HospitalSummaryCard label="Discharged" value={stats.discharged} hint="Went home" icon={CircleCheck} />
        <HospitalSummaryCard label="Completed visits" value={stats.completed} hint="Doctor appointments" icon={CalendarCheck} />
      </div>

      <div className={`${hospitalCardClass} flex flex-wrap gap-3`}>
        <input
          value={search}
          onChange={(e) => dispatch(setRecordSearch(e.target.value))}
          placeholder="Search patient, doctor or problem"
          aria-label="Search patient records"
          className={`${hospitalFieldClass} w-full sm:w-72`}
        />
        <select
          value={status}
          onChange={(e) => dispatch(setRecordStatus(e.target.value))}
          aria-label="Filter by status"
          className={hospitalFieldClass}
        >
          {patientRecordFilters.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {isError ? (
        <p className={`${hospitalCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : isLoading && records.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>Loading patient records...</p>
      ) : records.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No patient records found.</p>
      ) : (
        <section className={`${hospitalCardClass} overflow-x-auto`}>
          <table className="w-full min-w-230 text-left text-sm">
            <thead>
              <tr className="border-b border-hospital-border text-xs uppercase tracking-wide text-hospital-muted">
                {headers.map((header) => (
                  <th key={header} className="py-2 pr-3 font-medium">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((record) => {
                const style = patientRecordStatusStyles[record.status]

                return (
                  <tr key={record.id} className="border-b border-hospital-border/60 align-top last:border-0">
                    <td className={cellClass}>
                      <p className="font-semibold">{record.patient}</p>
                      <p className="text-xs text-hospital-muted">{record.details}</p>
                      {/* only emergency patients have a timeline page */}
                      {record.source === "emergency" && (
                        <Link
                          to={`${HOSPITAL_BASE_PATH}/emergency/${id}/case/${record.id}`}
                          className="text-xs font-semibold text-hospital-primary hover:underline"
                        >
                          View details
                        </Link>
                      )}
                    </td>
                    <td className={cellClass}>{record.source === "emergency" ? "Emergency" : "Appointment"}</td>
                    <td className={cellClass}>{record.problem || "—"}</td>
                    <td className={cellClass}>
                      <p>{record.doctor || "—"}</p>
                      <p className="text-xs text-hospital-muted">{record.department}</p>
                    </td>
                    <td className={cellClass}>{record.ward || "—"}</td>
                    <td className={cellClass}>{showDate(record.visitDate)}</td>
                    <td className={cellClass}>{showDate(record.admittedOn)}</td>
                    <td className={cellClass}>{showDate(record.dischargedOn)}</td>
                    <td className="py-3">
                      <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${style.className}`}>
                        {style.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
      )}

      <div className={`${hospitalCardClass} flex flex-wrap items-center justify-between gap-3`}>
        <p className="text-sm text-hospital-muted">
          Page {page} of {totalPages || 1} · {totalItems} records
        </p>
        <div className="flex gap-2">
          <button type="button" disabled={page === 1} onClick={() => dispatch(setRecordPage(page - 1))} className={pageButtonClass}>
            Prev
          </button>
          <button type="button" disabled={page >= totalPages} onClick={() => dispatch(setRecordPage(page + 1))} className={pageButtonClass}>
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

export default PatientRecords
