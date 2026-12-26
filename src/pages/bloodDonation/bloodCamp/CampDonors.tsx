import { useEffect } from "react"
import { Search, Send, UserPlus } from "lucide-react"
import { toast } from "sonner"

import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import {
  addCampOutsiderThunk,
  closeCampDonorModals,
  getCampDonorsThunk,
  getCampEligibleDonorsThunk,
  inviteCampDonorsThunk,
  openCampInvite,
  openCampMark,
  openCampOutsider,
  removeCampDonorThunk,
  setCampDonorCamp,
  setCampDonorFilter,
  setCampDonorGroup,
  setCampDonorModalError,
  setCampDonorSearch,
  setCampDonorTypeFilter,
  setCampInviteGroup,
  setCampMarkReason,
  setCampMarkStatus,
  setCampMarkUnits,
  setCampOutsiderErrors,
  setCampOutsiderField,
  toggleCampInviteDonor,
  updateCampDonorStatusThunk,
  updateCampDonorUnitsThunk, // CHANGED
} from "../../../store/slice/campDonor.slice"
import { getCampEventsThunk } from "../../../store/slice/campEvent.slice"
import { ALL_GROUPS, bloodGroups } from "../../../constants/public/bloods.constants"
import { ALL_CAMPS, CAMP_DEFER_REASON_MIN, campDonorFilters, campDonorTypeFilters } from "../../../constants/blood/campConstants/campDonor.constants"
import { bloodBankFieldClass, outlineButtonClass, primaryButtonClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { filterCampDonors, searchCampDonors, validateCampOutsider } from "../../../services/helper/blood/campHelper/campDonor.helper"
import type { CampDonorRow, CampOutsiderValues, CampStatusPayload } from "../../../types/type/blood/campType/CampDonor.type"
import BloodBankFilterTabs from "../../../components/bloodDonation/bloodBank/BloodBankFilterTabs"
import BloodBankEmptyState from "../../../components/bloodDonation/bloodBank/BloodBankEmptyState"
import CampDonorTable from "../../../components/bloodDonation/bloodCamp/CampDonorTable"
import CampDonationModal from "../../../components/bloodDonation/bloodCamp/CampDonationModal"
import CampOutsiderModal from "../../../components/bloodDonation/bloodCamp/CampOutsiderModal"
import CampInviteModal from "../../../components/bloodDonation/bloodCamp/CampInviteModal"

// CHANGED: real donors from CampRegistration - useState, donorsList, BLOOD_BANK_TODAY removed
const CampDonors = () => {
  const dispatch = useAppDispatch()
  const {
    rows, selectedCampId, search, group, filter, typeFilter,
    outsiderOpen, outsiderForm, outsiderErrors,
    inviteOpen, inviteGroup, eligible, selectedDonorIds,
    markTarget, markStatus, markUnits, markReason, modalError, isLoading, isError,
  } = useAppSelector((state) => state.campDonor)
  const camps = useAppSelector((state) => state.campEvent.camps) // camp dropdown

  useEffect(() => {
    dispatch(getCampEventsThunk())
  }, [dispatch])

  // reload whenever another camp is picked
  useEffect(() => {
    dispatch(getCampDonorsThunk(selectedCampId))
  }, [dispatch, selectedCampId])

  const selectedCamp = camps.find((camp) => camp.id === selectedCampId)
  // invite / add only for a chosen camp that is still open
  const canAddDonors = Boolean(selectedCamp) && selectedCamp?.status !== "cancelled" && selectedCamp?.view !== "past"

  // CHANGED: a walk-in donor can be added to a past camp too, until its units are handed over
  const isHandedOver = rows.some((row) => row.collectionLocked)
  const canAddOutsider = Boolean(selectedCamp) && selectedCamp?.status !== "cancelled" && !isHandedOver

  const searched = searchCampDonors(rows, search, group, typeFilter)
  const shownRows = filterCampDonors(searched, filter)
  const tabs = campDonorFilters.map((option) => ({ ...option, count: filterCampDonors(searched, option.value).length }))

  const showResult = (ok: boolean, message: string | undefined, fallback: string) => {
    if (ok) {
      toast.success(message)
      dispatch(getCampDonorsThunk(selectedCampId))
      dispatch(getCampEventsThunk()) // registrations / units on the camp cards change too
      return
    }
    toast.error(message ?? fallback)
  }

  // ---------- outsider ----------
  const saveOutsider = async () => {
    const found = validateCampOutsider(outsiderForm)
    dispatch(setCampOutsiderErrors(found))
    if (Object.keys(found).length > 0) return

    const response = await dispatch(addCampOutsiderThunk({ ...outsiderForm, age: Number(outsiderForm.age), bloodCampId: selectedCampId }))
    showResult(addCampOutsiderThunk.fulfilled.match(response), response.payload?.message, "Could not add the donor.")
  }

  // ---------- invite ----------
  const startInvite = () => {
    dispatch(openCampInvite())
    dispatch(getCampEligibleDonorsThunk({ bloodCampId: selectedCampId, bloodGroup: ALL_GROUPS }))
  }

  const changeInviteGroup = (value: string) => {
    dispatch(setCampInviteGroup(value))
    dispatch(getCampEligibleDonorsThunk({ bloodCampId: selectedCampId, bloodGroup: value }))
  }

  const sendInvites = async () => {
    const response = await dispatch(inviteCampDonorsThunk({ bloodCampId: selectedCampId, donorIds: selectedDonorIds }))
    showResult(inviteCampDonorsThunk.fulfilled.match(response), response.payload?.message, "Could not send invites.")
  }

  // ---------- mark status ----------
  const saveMark = async () => {
    if (!markTarget) return
    const data: CampStatusPayload = { status: markStatus }

    if (markStatus === "donated") {
      if (!/^[12]$/.test(markUnits)) {
        dispatch(setCampDonorModalError("Units must be 1 or 2"))
        return
      }
      data.unitsDonated = Number(markUnits)
    }
    if (markStatus === "deferred") {
      if (markReason.trim().length < CAMP_DEFER_REASON_MIN) {
        dispatch(setCampDonorModalError(`Reason must be at least ${CAMP_DEFER_REASON_MIN} characters`))
        return
      }
      data.deferReason = markReason.trim()
    }

    const response = await dispatch(updateCampDonorStatusThunk({ id: markTarget.id, data }))
    if (updateCampDonorStatusThunk.fulfilled.match(response)) showResult(true, response.payload.message, "")
  }

  // ---------- change units ---------- CHANGED
  const changeUnits = async (row: CampDonorRow) => {
    const unitsDonated = row.unitsDonated === 2 ? 1 : 2
    const response = await dispatch(updateCampDonorUnitsThunk({ id: row.id, unitsDonated }))
    showResult(updateCampDonorUnitsThunk.fulfilled.match(response), response.payload?.message, "Could not update the units.")
  }

  // ---------- remove ----------
  const removeDonor = async (row: CampDonorRow) => {
    const response = await dispatch(removeCampDonorThunk(row.id))
    showResult(removeCampDonorThunk.fulfilled.match(response), response.payload?.message, "Could not remove the donor.")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Donors</h1>
          <p className="text-sm text-blood-muted">Donors can give blood again 90 days after their last donation.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={startInvite} disabled={!canAddDonors} className={`${primaryButtonClass} flex items-center gap-2 disabled:opacity-40`}>
            <Send size={16} /> Invite donors
          </button>
          <button type="button" onClick={() => dispatch(openCampOutsider())} disabled={!canAddOutsider} className={`${outlineButtonClass} flex items-center gap-2 disabled:opacity-40`}>
            <UserPlus size={16} /> Add outsider
          </button>
        </div>
      </div>

      {/* CHANGED: pick a camp first - "All camps" is view only */}
      <select value={selectedCampId} onChange={(e) => dispatch(setCampDonorCamp(e.target.value))} aria-label="Camp" className={bloodBankFieldClass}>
        <option value={ALL_CAMPS}>All camps</option>
        {camps.map((camp) => (
          <option key={camp.id} value={camp.id}>
            {camp.title} · {camp.date}{camp.status === "cancelled" ? " (cancelled)" : ""}
          </option>
        ))}
      </select>
      {!canAddDonors && (
        <p className="text-xs text-blood-muted">Pick an upcoming or today's camp to invite donors. Outsiders can be added to a past camp until its units are handed over.</p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-blood-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => dispatch(setCampDonorSearch(e.target.value))}
            placeholder="Search by name, phone or city"
            aria-label="Search donors"
            className={`${bloodBankFieldClass} w-full pl-9`}
          />
        </label>
        <select value={group} onChange={(e) => dispatch(setCampDonorGroup(e.target.value))} aria-label="Blood group" className={bloodBankFieldClass}>
          <option value={ALL_GROUPS}>All blood groups</option>
          {bloodGroups.map((bloodGroup) => (
            <option key={bloodGroup} value={bloodGroup}>{bloodGroup}</option>
          ))}
        </select>
      </div>

      <BloodBankFilterTabs options={campDonorTypeFilters} value={typeFilter} onChange={(value) => dispatch(setCampDonorTypeFilter(value))} />
      <BloodBankFilterTabs options={tabs} value={filter} onChange={(value) => dispatch(setCampDonorFilter(value))} />

      {isError && <p className="text-sm font-semibold text-red-600">{isError}</p>}

      {shownRows.length === 0 ? (
        <BloodBankEmptyState
          title="No donors yet"
          message={isLoading ? "Loading donors..." : "Invite verified Seva donors or add outsiders to a camp."}
        />
      ) : (
        <CampDonorTable
          rows={shownRows}
          showCamp={selectedCampId === ALL_CAMPS}
          onMark={(row) => dispatch(openCampMark(row))}
          onRemove={removeDonor}
          onChangeUnits={changeUnits} // CHANGED
        />
      )}

      {outsiderOpen && (
        <CampOutsiderModal
          form={outsiderForm}
          errors={outsiderErrors}
          isLoading={isLoading}
          onChange={(name: keyof CampOutsiderValues, value: string) => dispatch(setCampOutsiderField({ name, value }))}
          onSave={saveOutsider}
          onClose={() => dispatch(closeCampDonorModals())}
        />
      )}

      {inviteOpen && (
        <CampInviteModal
          group={inviteGroup}
          donors={eligible}
          selectedIds={selectedDonorIds}
          isLoading={isLoading}
          onGroup={changeInviteGroup}
          onToggle={(userId) => dispatch(toggleCampInviteDonor(userId))}
          onSave={sendInvites}
          onClose={() => dispatch(closeCampDonorModals())}
        />
      )}

      {markTarget && (
        <CampDonationModal
          donor={markTarget}
          status={markStatus}
          units={markUnits}
          reason={markReason}
          error={modalError}
          isLoading={isLoading}
          onStatus={(value) => dispatch(setCampMarkStatus(value))}
          onUnits={(value) => dispatch(setCampMarkUnits(value))}
          onReason={(value) => dispatch(setCampMarkReason(value))}
          onSave={saveMark}
          onClose={() => dispatch(closeCampDonorModals())}
        />
      )}
    </div>
  )
}

export default CampDonors
