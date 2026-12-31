import { useEffect } from "react"
import { Navigate, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Briefcase, IndianRupee, MapPin, Video } from "lucide-react"
import AdminDoctorChambersTab from "../../components/admin/AdminDoctorChambersTab"
import AdminDoctorOverview from "../../components/admin/AdminDoctorOverview"
import AdminDoctorScheduleTab from "../../components/admin/AdminDoctorScheduleTab"
// CHANGED: real tabs instead of the fixed empty text
import AdminDoctorAppointmentsTab from "../../components/admin/AdminDoctorAppointmentsTab"
import AdminDoctorConsultationsTab from "../../components/admin/AdminDoctorConsultationsTab"
import AdminDoctorFollowUpsTab from "../../components/admin/AdminDoctorFollowUpsTab"
import AdminDoctorPatientsTab from "../../components/admin/AdminDoctorPatientsTab"
import AdminDoctorPrescriptionsTab from "../../components/admin/AdminDoctorPrescriptionsTab"
import AdminDoctorQueueTab from "../../components/admin/AdminDoctorQueueTab"
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminStatusBadge from "../../components/admin/AdminStatusBadge"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import {
  adminDoctorTabs,
  adminHospitalActiveStyles,
  adminOutlineButtonClass,
} from "../../constants/adminConstants/adminManagement.constants"
import { adminPath } from "../../services/helper/adminHelper/adminDashboard.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  clearAdminDoctorDetails,
  getAdminDoctorChambersThunk,
  getAdminDoctorDetailsThunk,
} from "../../store/slice/adminDoctorDetails.slice"

// CHANGED: new page. /adminDashboard/doctors/:userId/:tab (same as AdminHospitalDetails)
// The tab comes from the URL, so no useState. Read-only for now.
const AdminDoctorDetails = () => {
  const { userId = "", tab = "overview" } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { isLoading, isError, details, chambers } = useAppSelector((state) => state.adminDoctorDetails)

  // load once, so the summary cards are right on every tab
  useEffect(() => {
    dispatch(getAdminDoctorDetailsThunk(userId))
    dispatch(getAdminDoctorChambersThunk(userId))

    return () => {
      dispatch(clearAdminDoctorDetails())
    }
  }, [dispatch, userId])

  // unknown tab in the URL -> Overview
  if (!adminDoctorTabs.some((item) => item.value === tab)) {
    return <Navigate to={adminPath(`doctors/${userId}/overview`)} replace />
  }

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => navigate(adminPath("doctors"))}
        className={`${adminOutlineButtonClass} flex w-fit items-center gap-1`}
      >
        <ArrowLeft size={14} /> Back to doctors
      </button>

      {isLoading && !details ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading doctor...</p>
      ) : isError ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : (
        details && (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <AdminPageHeader title={details.name} subtitle={`${details.specialisation} · ${details.qualification}`} />
              <AdminStatusBadge style={adminHospitalActiveStyles[details.isActive ? "active" : "inactive"]} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AdminSummaryCard label="Experience" value={details.experience} hint="Years" icon={Briefcase} />
              <AdminSummaryCard label="Chambers" value={chambers.length} hint="Hospitals and clinics" icon={MapPin} />
              <AdminSummaryCard label="In-person fee" value={details.inPersonFee} hint="Rupees" icon={IndianRupee} />
              <AdminSummaryCard label="Online fee" value={details.onlineFee} hint="Rupees" icon={Video} />
            </div>

            {/* Tab pills (same as the hospital details page) */}
            <div className={`${adminCardClass} flex flex-wrap gap-2`}>
              {adminDoctorTabs.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => navigate(adminPath(`doctors/${userId}/${item.value}`))}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                    tab === item.value
                      ? "bg-admin-primary text-white"
                      : "border border-admin-border bg-admin-card text-admin-text hover:bg-admin-bg"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {tab === "overview" && <AdminDoctorOverview details={details} />}
            {tab === "chambers" && <AdminDoctorChambersTab />}
            {tab === "schedule" && <AdminDoctorScheduleTab userId={userId} />}
            {/* CHANGED: each tab loads its own data from the API */}
            {tab === "appointments" && <AdminDoctorAppointmentsTab userId={userId} />}
            {tab === "queue" && <AdminDoctorQueueTab userId={userId} />}
            {tab === "consultations" && <AdminDoctorConsultationsTab userId={userId} />}
            {tab === "patients" && <AdminDoctorPatientsTab userId={userId} />}
            {tab === "prescriptions" && <AdminDoctorPrescriptionsTab userId={userId} />}
            {tab === "followUps" && <AdminDoctorFollowUpsTab userId={userId} />}
          </>
        )
      )}
    </div>
  )
}

export default AdminDoctorDetails
