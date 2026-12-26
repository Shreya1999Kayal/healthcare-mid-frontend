import { AlertTriangle, ClipboardList, Droplets, PackageCheck } from "lucide-react"
import { useOutletContext } from "react-router-dom"

import { buildInventoryRows, getInventoryTotals } from "../../../services/helper/blood/bloodBankHelper/bloodBankInventory.helper"
import { countNewRequests } from "../../../services/helper/blood/bloodBankHelper/bloodBankRequest.helper" // CHANGED: was countBloodBankRequests
import type { BloodBankOutletContext } from "../../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"
import BloodBankSummaryCard from "../../../components/bloodDonation/bloodBank/BloodBankSummaryCard"
import StockOverview from "../../../components/bloodDonation/bloodBank/StockOverview"
import LatestRequests from "../../../components/bloodDonation/bloodBank/LatestRequests"
import BloodBankRecentNotifications from "../../../components/bloodDonation/bloodBank/BloodBankRecentNotifications"
import CampDashboard from "../bloodCamp/CampDashboard" // CHANGED: camp has its own dashboard

const BloodBankDashboard = () => {
  // CHANGED: + patientRequests (already sent by BloodBankLayout)
  const { bank, stock, requests, patientRequests, lowStockLimit, notifications } = useOutletContext<BloodBankOutletContext>()

  const rows = buildInventoryRows(stock, requests, patientRequests, lowStockLimit) // CHANGED: + patientRequests
  const totals = getInventoryTotals(rows)
  const lowGroups = rows.filter((row) => row.level !== "ok").length
  const newRequests = countNewRequests(requests, patientRequests) // CHANGED
  const isCamp = bank.role === "bloodCamp" // CHANGED: camp has no inventory

  // CHANGED: camp role sees its own Dashboard (camps, donors, collections + charts) instead of the bank one
  if (isCamp) {
    return <CampDashboard />
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Welcome, {bank.name}</h1>
        <p className="text-sm text-blood-muted">Your blood stock and requests at a glance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {!isCamp && <BloodBankSummaryCard label="Total units" value={totals.total} hint="In the bank" icon={Droplets} />} {/* CHANGED: hidden for camp */}
        {!isCamp && <BloodBankSummaryCard label="Available units" value={totals.available} hint={`${totals.reserved} reserved`} icon={PackageCheck} />} {/* CHANGED: hidden for camp */}
        {!isCamp && <BloodBankSummaryCard label="Low or out of stock" value={lowGroups} hint="Blood groups" icon={AlertTriangle} />} {/* CHANGED: hidden for camp */}
        {!isCamp && ( // CHANGED: camp has no Blood requests section
          <BloodBankSummaryCard
            label="New requests"
            value={newRequests.total}
            hint={`Hospital ${newRequests.hospital} · Patient ${newRequests.patient}`}
            icon={ClipboardList}
          />
        )}
      </div>

      {!isCamp && <StockOverview rows={rows} bankId={bank.id} />} {/* CHANGED: hidden for camp */}

      <div className="grid gap-6 lg:grid-cols-2">
        {!isCamp && <LatestRequests requests={requests} patientRequests={patientRequests} bankId={bank.id} />} {/* CHANGED: hidden for camp */}
        <BloodBankRecentNotifications notifications={notifications} bankId={bank.id} />
      </div>
    </div>
  )
}

export default BloodBankDashboard