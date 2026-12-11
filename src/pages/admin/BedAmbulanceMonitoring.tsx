import { useEffect, useMemo } from "react" // CHANGED: useState removed
import { Activity, Ambulance, BedDouble } from "lucide-react"
import AdminFilterBar from "../../components/admin/AdminFilterBar"
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminStatusBadge from "../../components/admin/AdminStatusBadge"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import AdminTable from "../../components/admin/AdminTable"
import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import {
  adminAmbulanceStatusStyles,
  adminCellClass,
  adminIcuStatusStyles,
  adminRowClass,
} from "../../constants/adminConstants/adminManagement.constants" // CHANGED: no mock adminHospitalCapacity / adminAmbulances
import { ambulanceTypeLabels } from "../../constants/hospitalConstants/hospitalAmbulance.constants" // CHANGED: "bls" -> "Basic life support"
import {
  getPercent,
  matchesOption,
  matchesSearch,
  styleOptions,
} from "../../services/helper/adminHelper/adminManagement.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getAdminBedAmbulanceThunk,
  setHospital,
  setSearch,
  setStatus,
} from "../../store/slice/adminBedAmbulance.slice"

// CHANGED: whole page now uses the API + Redux (mock data and useState removed)
// View only: hospitals update their own beds and ambulances
const BedAmbulanceMonitoring = () => {
  const dispatch = useAppDispatch()
  const { isLoading, isError, summary, beds, ambulances, hospitalOptions, filters } = useAppSelector(
    (state) => state.adminBedAmbulance,
  )

  // CHANGED: load real data once
  useEffect(() => {
    dispatch(getAdminBedAmbulanceThunk())
  }, [dispatch])

  // CHANGED: filter beds by search + hospital (no extra API call)
  const shownCapacity = useMemo(
    () =>
      beds.filter(
        (row) => matchesSearch(filters.search, [row.hospital, row.city]) && matchesOption(filters.hospitalId, row.id),
      ),
    [beds, filters.search, filters.hospitalId],
  )

  // CHANGED: filter ambulances by search + hospital + status
  const shownAmbulances = useMemo(
    () =>
      ambulances.filter(
        (item) =>
          matchesSearch(filters.search, [item.vehicleNo, item.driver, item.hospital]) &&
          matchesOption(filters.hospitalId, item.hospitalId) &&
          matchesOption(filters.status, item.status),
      ),
    [ambulances, filters.search, filters.hospitalId, filters.status],
  )

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Beds and ambulances" subtitle="Free beds, ICU beds and ambulance status for each hospital." />

      {/* CHANGED: cards from the API summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <AdminSummaryCard label="Free general beds" value={summary.freeGeneral} hint="All hospitals" icon={BedDouble} />
        <AdminSummaryCard label="Free ICU beds" value={summary.freeIcu} hint="All hospitals" icon={Activity} />
        <AdminSummaryCard
          label="Ambulances available"
          value={summary.ambulancesAvailable}
          hint={`Out of ${summary.ambulancesTotal}`}
          icon={Ambulance}
        />
      </div>

      {/* CHANGED: filters live in Redux, hospital dropdown comes from the API */}
      <AdminFilterBar
        search={filters.search}
        onSearch={(value) => dispatch(setSearch(value))}
        placeholder="Search hospital, vehicle or driver"
        filters={[
          { label: "All hospitals", value: filters.hospitalId, options: hospitalOptions, onChange: (value) => dispatch(setHospital(value)) },
          {
            label: "All ambulance statuses",
            value: filters.status,
            options: styleOptions(adminAmbulanceStatusStyles),
            onChange: (value) => dispatch(setStatus(value)),
          },
        ]}
      />

      {/* CHANGED: loading / error */}
      {isLoading ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading beds and ambulances...</p>
      ) : isError ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : (
        <>
          <h2 className="text-lg font-bold text-admin-text">Beds</h2>
          <AdminTable headers={["Hospital", "General beds", "ICU beds", "ICU status"]} isEmpty={shownCapacity.length === 0}>
            {shownCapacity.map((row) => (
              <tr key={row.id} className={adminRowClass}>
                <td className={adminCellClass}>
                  <p className="font-semibold text-admin-text">{row.hospital}</p>
                  <p className="text-xs text-admin-muted">{row.city}</p>
                </td>
                <td className={adminCellClass}>
                  <p className="font-semibold text-admin-text">
                    {row.generalFree} / {row.generalTotal} free
                  </p>
                  <div className="mt-1 h-2 w-32 rounded-full bg-admin-bg">
                    <div
                      className="h-2 rounded-full bg-admin-primary"
                      style={{ width: `${getPercent(row.generalFree, row.generalTotal)}%` }}
                    />
                  </div>
                </td>
                <td className={adminCellClass}>
                  <p className="font-semibold text-admin-text">
                    {row.icuFree} / {row.icuTotal} free
                  </p>
                  <div className="mt-1 h-2 w-32 rounded-full bg-admin-bg">
                    {/* CHANGED: colour from the API status */}
                    <div
                      className={`h-2 rounded-full ${row.icuStatus === "critical" ? "bg-red-500" : "bg-emerald-500"}`}
                      style={{ width: `${getPercent(row.icuFree, row.icuTotal)}%` }}
                    />
                  </div>
                </td>
                <td className={adminCellClass}>
                  {/* CHANGED: ok / critical / none from the API */}
                  <AdminStatusBadge style={adminIcuStatusStyles[row.icuStatus]} />
                </td>
              </tr>
            ))}
          </AdminTable>

          <h2 className="text-lg font-bold text-admin-text">Ambulances</h2>
          <AdminTable headers={["Vehicle", "Hospital", "Driver", "Type", "Status"]} isEmpty={shownAmbulances.length === 0}>
            {shownAmbulances.map((item) => (
              <tr key={item.id} className={adminRowClass}>
                <td className={`${adminCellClass} font-semibold text-admin-text`}>{item.vehicleNo}</td>
                <td className={`${adminCellClass} text-admin-text`}>{item.hospital}</td>
                <td className={adminCellClass}>
                  <p className="text-admin-text">{item.driver}</p>
                  {/* CHANGED: driver phone from the API */}
                  <p className="text-xs text-admin-muted">{item.driverPhone}</p>
                </td>
                <td className={`${adminCellClass} text-admin-text`}>
                  {ambulanceTypeLabels[item.ambulanceType] ?? item.ambulanceType}
                </td>
                <td className={adminCellClass}>
                  <AdminStatusBadge style={adminAmbulanceStatusStyles[item.status]} />
                </td>
              </tr>
            ))}
          </AdminTable>
        </>
      )}
    </div>
  )
}

export default BedAmbulanceMonitoring
