import { toast } from "sonner"

import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import {
  acceptBloodBankHandoverThunk,
  closeHandoverReject,
  openHandoverReject,
  rejectBloodBankHandoverThunk,
  setHandoverRejectError,
  setHandoverRejectReason,
} from "../../../store/slice/bloodBankHandover.slice"
import { getBloodInventoryThunk } from "../../../store/slice/bloodInventory.slice"
import {
  bloodBankCardClass,
  bloodBankFieldClass,
  outlineButtonClass,
  primaryButtonClass,
} from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { CAMP_HANDOVER_REJECT_MIN } from "../../../constants/blood/campConstants/campCollection.constants"
import type { CampCollection } from "../../../types/type/blood/campType/CampCollection.type"
import BloodBankEmptyState from "./BloodBankEmptyState"
import CampCollectionUnitsGrid from "../bloodCamp/CampCollectionUnitsGrid"

// CHANGED: camp collections handed over to this bank (list is loaded by the BloodRequests page)
const BloodBankCampHandovers = () => {
  const dispatch = useAppDispatch()
  const { handovers, rejectTarget, rejectReason, rejectError, busyId, isLoading, isError } = useAppSelector(
    (state) => state.bloodBankHandover,
  )

  const accept = async (item: CampCollection) => {
    const response = await dispatch(acceptBloodBankHandoverThunk(item.id))
    if (acceptBloodBankHandoverThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(getBloodInventoryThunk()) // inventory numbers go up
      return
    }
    toast.error(response.payload?.message ?? "Could not accept the handover.")
  }

  const reject = async () => {
    if (!rejectTarget) return
    if (rejectReason.trim().length < CAMP_HANDOVER_REJECT_MIN) {
      dispatch(setHandoverRejectError(`Reason must be at least ${CAMP_HANDOVER_REJECT_MIN} characters`))
      return
    }
    const response = await dispatch(rejectBloodBankHandoverThunk({ id: rejectTarget.id, reason: rejectReason.trim() }))
    if (rejectBloodBankHandoverThunk.fulfilled.match(response)) toast.success(response.payload.message)
  }

  if (isError) return <p className="text-sm font-semibold text-red-600">{isError}</p>

  if (handovers.length === 0) {
    return (
      <BloodBankEmptyState
        title="No camp handovers"
        message={isLoading ? "Loading camp handovers..." : "Units handed over by camps will show here."}
      />
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {handovers.map((item) => (
        <div key={item.id} className={`${bloodBankCardClass} flex flex-col gap-3`}>
          <div>
            <h3 className="font-bold text-blood-navy">{item.campTitle}</h3>
            <p className="text-sm text-blood-muted">
              {item.organiserName} · {item.campDate} · {item.venue}
            </p>
          </div>

          <CampCollectionUnitsGrid units={item.units} />
          <p className="text-sm font-semibold text-blood-navy">Total: {item.totalUnits} unit(s)</p>

          {rejectTarget?.id === item.id ? (
            <div className="flex flex-col gap-2">
              <input
                value={rejectReason}
                onChange={(e) => dispatch(setHandoverRejectReason(e.target.value))}
                placeholder="Reason for rejecting"
                className={bloodBankFieldClass}
              />
              {rejectError && <p className="text-xs font-semibold text-red-600">{rejectError}</p>}
              <div className="flex gap-2">
                <button type="button" disabled={busyId === item.id} onClick={reject} className={primaryButtonClass}>
                  Send
                </button>
                <button type="button" onClick={() => dispatch(closeHandoverReject())} className={outlineButtonClass}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <button type="button" disabled={busyId === item.id} onClick={() => accept(item)} className={primaryButtonClass}>
                Accept
              </button>
              <button type="button" onClick={() => dispatch(openHandoverReject(item))} className={outlineButtonClass}>
                Reject
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default BloodBankCampHandovers
