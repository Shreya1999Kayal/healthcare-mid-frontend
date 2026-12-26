import { useEffect } from "react"
import { Inbox } from "lucide-react"
import { toast } from "sonner" // CHANGED
import { donorCardClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import DonorPatientRequestCard from "../../../components/bloodDonation/bloodDonor/DonorPatientRequestCard"
import {
  acceptDonorPatientRequestThunk,
  cancelDonorPatientRequestThunk, // CHANGED
  getDonorPatientRequestsThunk,
  markDonorPatientRequestDonatedThunk,
  rejectDonorPatientRequestThunk,
  setDonorPatientRequestTab,
  type DonorPatientRequestTab,
} from "../../../store/slice/donorPatientRequest.slice"
import type { DonorPatientRequest } from "../../../types/type/blood/donorType/DonorPatientRequest.type"

const tabs: { value: DonorPatientRequestTab; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "donated", label: "Donated" },
  { value: "rejected", label: "Rejected" },
  { value: "expired", label: "Expired" },
]

const belongsInTab = (request: DonorPatientRequest, tab: DonorPatientRequestTab) => {
  if (tab === "accepted") return ["accepted", "dispatched", "delivered"].includes(request.status)
  if (tab === "rejected") return ["rejected", "cancelled", "autoCancelled"].includes(request.status)
  return request.status === tab
}

const DonorPatientRequests = () => {
  const dispatch = useAppDispatch()
  const { requests, selectedTab, isLoading, isSubmitting, error } = useAppSelector((state) => state.donorPatientRequests)
  useEffect(() => { void dispatch(getDonorPatientRequestsThunk()) }, [dispatch])

  const visible = requests.filter((request) => belongsInTab(request, selectedTab))
  const runAction = async (action: () => Promise<{ meta: { requestStatus: string }; payload?: unknown }>) => {
    const result = await action()
    if (result.meta.requestStatus === "rejected") {
      toast.error(String(result.payload ?? "Something went wrong.")) // CHANGED: reloading the list clears the red box, so show it here
      void dispatch(getDonorPatientRequestsThunk())
    }
  }
  const reject = async (id: string, reason: string) => {
    const result = await dispatch(rejectDonorPatientRequestThunk({ id, reason }))
    if (rejectDonorPatientRequestThunk.rejected.match(result)) void dispatch(getDonorPatientRequestsThunk())
  }

  return <section className="flex flex-col gap-5">
    <header>
      <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Patient requests</h1>
      <p className="text-sm text-blood-muted">Requests sent to you after the patient’s payment. Accept to share contact, or reject to refund the provider fee.</p>
    </header>

    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter patient requests">
      {tabs.map((tab) => <button key={tab.value} type="button" role="tab" aria-selected={selectedTab === tab.value}
        onClick={() => dispatch(setDonorPatientRequestTab(tab.value))}
        className={selectedTab === tab.value ? "rounded-full bg-blood-primary px-4 py-2 text-sm font-semibold text-white" : "rounded-full border border-blood-border bg-white px-4 py-2 text-sm font-semibold text-blood-navy"}>
        {tab.label} ({requests.filter((request) => belongsInTab(request, tab.value)).length})
      </button>)}
    </div>

    {error && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}<button type="button" onClick={() => void dispatch(getDonorPatientRequestsThunk())} className="ml-2 font-semibold underline">Try again</button></div>}
    {isLoading ? <p className="text-sm text-blood-muted">Loading patient requests…</p> : visible.length === 0 ?
      <div className={`${donorCardClass} flex flex-col items-center py-12 text-center`}><Inbox size={26} className="text-blood-primary" /><p className="mt-3 font-semibold text-blood-navy">No {selectedTab} requests</p><p className="text-sm text-blood-muted">Paid patient requests will appear here.</p></div> :
      <div className="grid gap-4 md:grid-cols-2">{visible.map((request) => <DonorPatientRequestCard key={request.id} request={request} isSubmitting={isSubmitting}
        onAccept={() => void runAction(() => dispatch(acceptDonorPatientRequestThunk(request.id)))}
        onReject={(reason) => void reject(request.id, reason)}
        onCancel={(reason) => void runAction(() => dispatch(cancelDonorPatientRequestThunk({ id: request.id, reason })))} // CHANGED
        onDonated={() => void runAction(() => dispatch(markDonorPatientRequestDonatedThunk(request.id)))} />)}</div>}
  </section>
}

export default DonorPatientRequests
