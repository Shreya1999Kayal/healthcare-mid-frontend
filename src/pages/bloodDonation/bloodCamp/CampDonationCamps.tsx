import { useEffect } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"

import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import {
  cancelCampEventThunk,
  closeCampEventForm,
  closeCampModals,
  createCampEventThunk,
  getCampEventsThunk,
  openCancelCampEvent,
  openEditCampEvent,
  openNewCampEvent,
  setCampCancelReason,
  setCampEventErrors,
  setCampEventField,
  setCampEventView,
  setCampModalError,
  updateCampEventThunk,
} from "../../../store/slice/campEvent.slice"
import { getCampPartnerBanksThunk } from "../../../store/slice/campProfile.slice"
import { CAMP_CANCEL_REASON_MIN, campEmptyMessages, campViewOptions } from "../../../constants/blood/campConstants/campEvent.constants"
import { primaryButtonClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { buildCampPayload, getCampsForView, validateCampEvent } from "../../../services/helper/blood/campHelper/campEvent.helper"
import type { CampEventFormValues } from "../../../types/type/blood/campType/CampEvent.type"
import BloodBankFilterTabs from "../../../components/bloodDonation/bloodBank/BloodBankFilterTabs"
import BloodBankEmptyState from "../../../components/bloodDonation/bloodBank/BloodBankEmptyState"
import CampPartnerBankCard from "../../../components/bloodDonation/bloodCamp/CampPartnerBankCard"
import CampEventCard from "../../../components/bloodDonation/bloodCamp/CampEventCard"
import CampEventForm from "../../../components/bloodDonation/bloodCamp/CampEventForm"
import CampCancelModal from "../../../components/bloodDonation/bloodCamp/CampCancelModal"

// CHANGED: real camps from the API - useState, mock campEvents, getCampOrganiser and BLOOD_BANK_TODAY removed
const CampDonationCamps = () => {
  const dispatch = useAppDispatch()
  const {
    camps, counts, today, view, formOpen, editingId, form, formErrors,
    cancelTarget, cancelReason, modalError, isLoading, isError,
  } = useAppSelector((state) => state.campEvent)
  const { profile, partnerBanks } = useAppSelector((state) => state.campProfile) // profile is loaded by the layout

  // load camps + verified banks for the form dropdown
  useEffect(() => {
    dispatch(getCampEventsThunk())
    dispatch(getCampPartnerBanksThunk())
  }, [dispatch])

  const shownCamps = getCampsForView(camps, view)
  const tabs = campViewOptions.map((option) => ({ ...option, count: counts[option.value] }))
  const emptyText = campEmptyMessages[view]

  // success -> toast + reload list (counts and tabs stay correct)
  const showResult = (ok: boolean, message: string | undefined, fallback: string) => {
    if (ok) {
      toast.success(message)
      dispatch(getCampEventsThunk())
      return
    }
    toast.error(message ?? fallback)
  }

  const changeField = (name: keyof CampEventFormValues, value: string) => {
    dispatch(setCampEventField({ name, value }))
  }

  const saveCamp = async () => {
    const found = validateCampEvent(form, today)
    dispatch(setCampEventErrors(found))
    if (Object.keys(found).length > 0) return

    const data = buildCampPayload(form)
    if (editingId) {
      const response = await dispatch(updateCampEventThunk({ id: editingId, data }))
      showResult(updateCampEventThunk.fulfilled.match(response), response.payload?.message, "Could not save the camp.")
      return
    }
    const response = await dispatch(createCampEventThunk(data))
    showResult(createCampEventThunk.fulfilled.match(response), response.payload?.message, "Could not create the camp.")
  }

  const saveCancel = async () => {
    if (!cancelTarget) return
    if (cancelReason.trim().length < CAMP_CANCEL_REASON_MIN) {
      dispatch(setCampModalError(`Reason must be at least ${CAMP_CANCEL_REASON_MIN} characters`))
      return
    }
    const response = await dispatch(cancelCampEventThunk({ id: cancelTarget.id, reason: cancelReason.trim() }))
    if (cancelCampEventThunk.fulfilled.match(response)) showResult(true, response.payload.message, "")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Donation camps</h1>
          <p className="text-sm text-blood-muted">Plan new camps. Units are counted from the donors you mark as donated.</p>
        </div>
        <button
          type="button"
          onClick={() => dispatch(openNewCampEvent(profile?.partnerBankId ?? ""))} // default partner from Profile
          className={`${primaryButtonClass} flex items-center gap-2`}
        >
          <Plus size={16} /> New camp
        </button>
      </div>

      {/* CHANGED: real partner bank from camp Profile (was mock CampOrganiserInfo) */}
      <CampPartnerBankCard partnerBank={profile?.partnerBank ?? null} />

      <BloodBankFilterTabs options={tabs} value={view} onChange={(value) => dispatch(setCampEventView(value))} />

      {isError && <p className="text-sm font-semibold text-red-600">{isError}</p>}

      {shownCamps.length === 0 ? (
        <BloodBankEmptyState title={emptyText.title} message={isLoading ? "Loading camps..." : emptyText.message} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shownCamps.map((camp) => (
            <CampEventCard
              key={camp.id}
              camp={camp}
              onEdit={(item) => dispatch(openEditCampEvent(item))}
              onCancel={(item) => dispatch(openCancelCampEvent(item))}
            />
          ))}
        </div>
      )}

      {formOpen && (
        <CampEventForm
          form={form}
          errors={formErrors}
          isEditing={editingId !== null}
          partnerBanks={partnerBanks}
          isLoading={isLoading}
          onChange={changeField}
          onSave={saveCamp}
          onClose={() => dispatch(closeCampEventForm())}
        />
      )}

      {cancelTarget && (
        <CampCancelModal
          camp={cancelTarget}
          reason={cancelReason}
          error={modalError}
          isLoading={isLoading}
          onChange={(value) => dispatch(setCampCancelReason(value))}
          onSave={saveCancel}
          onClose={() => dispatch(closeCampModals())}
        />
      )}
    </div>
  )
}

export default CampDonationCamps
