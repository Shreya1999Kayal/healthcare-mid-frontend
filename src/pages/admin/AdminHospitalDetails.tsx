import { useEffect } from "react"
import { Navigate, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, BedDouble, GitBranch, Layers, Stethoscope } from "lucide-react"
import AdminHospitalAmbulancesTab from "../../components/admin/AdminHospitalAmbulancesTab" // CHANGED
import AdminHospitalBedsTab from "../../components/admin/AdminHospitalBedsTab"
import AdminHospitalBranchesTab from "../../components/admin/AdminHospitalBranchesTab"
import AdminHospitalDepartmentsTab from "../../components/admin/AdminHospitalDepartmentsTab"
import AdminHospitalDoctorsTab from "../../components/admin/AdminHospitalDoctorsTab" // CHANGED
import AdminHospitalOverview from "../../components/admin/AdminHospitalOverview"
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminStatusBadge from "../../components/admin/AdminStatusBadge"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import {
  adminHospitalActiveStyles,
  adminHospitalTabs,
  adminOutlineButtonClass,
} from "../../constants/adminConstants/adminManagement.constants"
import { adminPath } from "../../services/helper/adminHelper/adminDashboard.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  clearAdminHospitalDetails,
  closeForm,
  closeRejectBox, // CHANGED
  getAdminAmbulancesThunk, // CHANGED
  getAdminBranchesThunk,
  getAdminDepartmentsThunk,
  getAdminHospitalDetailsThunk,
  getAdminHospitalDoctorsThunk, // CHANGED
  getAdminWardsThunk,
} from "../../store/slice/adminHospitalDetails.slice"

// CHANGED: new page. /adminDashboard/hospitals/:userId/:tab
// The tab comes from the URL, so no useState
const AdminHospitalDetails = () => {
  const { userId = "", tab = "overview" } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  // CHANGED: + doctorLinks
  const { isLoading, isError, details, branches, departments, wards, doctorLinks } = useAppSelector(
    (state) => state.adminHospitalDetails,
  )

  // load everything once, so the summary cards are right on every tab
  useEffect(() => {
    dispatch(getAdminHospitalDetailsThunk(userId))
    dispatch(getAdminBranchesThunk(userId))
    dispatch(getAdminDepartmentsThunk(userId))
    dispatch(getAdminWardsThunk(userId))
    dispatch(getAdminAmbulancesThunk(userId)) // CHANGED: load ambulances too
    dispatch(getAdminHospitalDoctorsThunk(userId)) // CHANGED: doctors + requests

    // leaving the page -> clear, so another hospital doesn't show old data
    return () => {
      dispatch(clearAdminHospitalDetails())
    }
  }, [dispatch, userId])

  // new tab -> close any open Add / Edit form
  useEffect(() => {
    dispatch(closeForm())
    dispatch(closeRejectBox()) // CHANGED: new tab -> close any open reason box
  }, [dispatch, tab])

  // unknown tab in the URL -> Overview
  if (!adminHospitalTabs.some((item) => item.value === tab)) {
    return <Navigate to={adminPath(`hospitals/${userId}/overview`)} replace />
  }

  const totalBeds = wards.reduce((sum, ward) => sum + ward.total, 0)

  // CHANGED: counts for the summary card + tab pill
  const approvedDoctors = doctorLinks.filter((item) => item.status === "approved").length
  const pendingDoctors = doctorLinks.filter((item) => item.status === "pending").length

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => navigate(adminPath("hospitals"))}
        className={`${adminOutlineButtonClass} flex w-fit items-center gap-1`}
      >
        <ArrowLeft size={14} /> Back to hospitals
      </button>

      {isLoading && !details ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading hospital...</p>
      ) : isError ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : (
        details && (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <AdminPageHeader title={details.name} subtitle={`${details.hospitalType} · ${details.city}`} />
              <AdminStatusBadge style={adminHospitalActiveStyles[details.isActive ? "active" : "inactive"]} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AdminSummaryCard label="Branches" value={branches.length} hint="Including main" icon={GitBranch} />
              <AdminSummaryCard label="Departments" value={departments.length} hint="In this hospital" icon={Layers} />
              {/* CHANGED: real count (was 0) */}
              <AdminSummaryCard
                label="Doctors"
                value={approvedDoctors}
                hint={pendingDoctors > 0 ? `${pendingDoctors} waiting for approval` : "Approved doctors"}
                icon={Stethoscope}
              />
              <AdminSummaryCard label="Beds" value={totalBeds} hint={`In ${wards.length} wards`} icon={BedDouble} />
            </div>

            {/* Tab pills (like All / General ward / ICU on the hospital Beds page) */}
            <div className={`${adminCardClass} flex flex-wrap gap-2`}>
              {adminHospitalTabs.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => navigate(adminPath(`hospitals/${userId}/${item.value}`))}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                    tab === item.value
                      ? "bg-admin-primary text-white"
                      : "border border-admin-border bg-admin-card text-admin-text hover:bg-admin-bg"
                  }`}
                >
                  {item.label}
                  {item.value === "doctors" && pendingDoctors > 0 ? ` (${pendingDoctors})` : ""} {/* CHANGED: pending count */}
                </button>
              ))}
            </div>

            {tab === "overview" && <AdminHospitalOverview details={details} />}
            {tab === "branches" && <AdminHospitalBranchesTab userId={userId} />}
            {tab === "departments" && <AdminHospitalDepartmentsTab userId={userId} />}
            {tab === "beds" && <AdminHospitalBedsTab userId={userId} />}
            {tab === "ambulances" && <AdminHospitalAmbulancesTab userId={userId} />} {/* CHANGED */}
            {tab === "doctors" && <AdminHospitalDoctorsTab userId={userId} />} {/* CHANGED: real Doctors tab */}
          </>
        )
      )}
    </div>
  )
}

export default AdminHospitalDetails
