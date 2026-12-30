import { useEffect, useState } from "react"
import { useOutletContext } from "react-router-dom"
import { toast } from "sonner"
import { Check, Droplet, MapPin, X } from "lucide-react"
import {
  patientCardClass,
  patientFieldClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import {
  PATIENT_BLOOD_FEE,
  PATIENT_BLOOD_REFUND,
  PATIENT_BLOOD_UNIT_PRICE, // CHANGED
  PATIENT_BLOOD_REPLY_DAYS, // CHANGED
  PATIENT_THEME_COLOR,
  patientBloodTargetLabels,
  patientBloodTargetTabs,
} from "../../constants/patientConstants/patientCare.constants"
import { bloodComponentLabels } from "../../constants/hospitalConstants/hospitalBlood.constants"
import {
  getBloodOrderFromResponse,
  getBloodRequestFromResponse,
  isBloodProviderChosen,
  toBloodRequestFormData,
} from "../../services/helper/patientHelper/patientCare.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  backToBloodFormStep,
  createBloodOrderThunk,
  createBloodRequestThunk,
  getBloodProvidersThunk,
  reportBloodPaymentFailedThunk,
  setBloodPayError,
  setBloodProviderTab,
  toggleBloodProvider,
  verifyBloodPaymentThunk,
} from "../../store/slice/patientBloodRequest.slice"
import type { PatientBloodFilesProps } from "../../types/interface/patientInterface/PatientBloodRequest.interface"
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"
import type { PatientBloodOrder } from "../../types/type/patientType/PatientCare.type"
import type { BloodComponent } from "../../types/type/hospitalType/HospitalBlood.type"

// step 2 - choose providers and pay the fee for each selected provider
const PatientBloodProviderPicker = ({ filesRef }: PatientBloodFilesProps) => {
  const { patient } = useOutletContext<PatientOutletContext>()
  const dispatch = useAppDispatch()
  const { form, providerTab, providers, providersLoading, providersError, chosen, draftId, payStatus, saveError } =
    useAppSelector((state) => state.patientBloodRequest)
  const [donorCity, setDonorCity] = useState("")

  // tab changed -> load that list (blood group decides the stock shown)
  useEffect(() => {
    dispatch(getBloodProvidersThunk({ type: providerTab, group: form.group, city: providerTab === "donor" ? donorCity : undefined }))
  }, [dispatch, providerTab, form.group, donorCity])

  // units x ₹20 (once) + provider fee for each selected provider
  const unitTotal = Number(form.units) * PATIENT_BLOOD_UNIT_PRICE
  const providerTotal = chosen.length * PATIENT_BLOOD_FEE
  const total = unitTotal + providerTotal
  const isBusy = payStatus === "saving" || payStatus === "paying" || payStatus === "verifying"
  const tabLabel = patientBloodTargetLabels[providerTab].toLowerCase()

  const openRazorpay = (order: PatientBloodOrder) => {
    // script did not load
    if (!window.Razorpay) {
      dispatch(setBloodPayError("Payment window could not load. Check your internet and try again."))
      dispatch(reportBloodPaymentFailedThunk(order.orderId))
      return
    }

    const razorpay = new window.Razorpay({
      key: order.keyId,
      amount: order.amount, // paise, from backend
      currency: order.currency,
      order_id: order.orderId,
      name: "Seva",
      description: `Blood request to ${chosen.length} provider(s)`,
      prefill: {
        name: patient.profile.name,
        email: patient.profile.email,
        contact: patient.profile.phone,
      },
      theme: { color: PATIENT_THEME_COLOR },

      // paid -> backend checks signature and sends the request
      handler: async (response) => {
        const result = await dispatch(verifyBloodPaymentThunk(response))
        if (verifyBloodPaymentThunk.fulfilled.match(result)) {
          toast.success(result.payload.message)
        }
      },

      // closed without paying -> Retry
      modal: {
        ondismiss: () => {
          dispatch(reportBloodPaymentFailedThunk(order.orderId))
        },
      },
    })

    // card declined etc. Window stays open, only show the reason
    razorpay.on("payment.failed", (response) => {
      dispatch(setBloodPayError(response.error.description || "Payment failed. Please try again."))
    })

    razorpay.open()
  }

  // 1. save request + files once (Retry reuses draftId) 2. order 3. Razorpay
  const payNow = async () => {
    if (chosen.length === 0) {
      dispatch(setBloodPayError("Pick at least one hospital, blood bank or donor."))
      return
    }

    let requestId = draftId
    if (!requestId) {
      const formData = toBloodRequestFormData(form, filesRef.current, chosen)
      const saved = await dispatch(createBloodRequestThunk(formData))
      if (!createBloodRequestThunk.fulfilled.match(saved)) return // error shows below
      requestId = getBloodRequestFromResponse(saved.payload).id
    }

    const result = await dispatch(createBloodOrderThunk(requestId))
    if (!createBloodOrderThunk.fulfilled.match(result)) return
    openRazorpay(getBloodOrderFromResponse(result.payload))
  }

  return (
    <div className={`${patientCardClass} flex flex-col gap-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-patient-navy">Choose where to request</h2>
          <p className="text-sm text-patient-muted">
            {form.units} unit(s) of <span className="font-bold text-red-600">{form.group}</span> ·{" "}
            {bloodComponentLabels[form.component as BloodComponent]}
          </p>
        </div>
        <span className="text-xs font-semibold text-patient-muted">Step 2 of 2</span>
      </div>

      {/* tab pills */}
      <div className="flex flex-wrap gap-2">
        {patientBloodTargetTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => dispatch(setBloodProviderTab(tab.value))}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              providerTab === tab.value ? "bg-patient-primary text-white" : "bg-patient-bg text-patient-navy"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {providerTab === "donor" && (
        <label className="flex flex-col gap-1 text-sm font-semibold text-patient-navy">
          Filter donors by city
          <input
            value={donorCity}
            onChange={(event) => setDonorCity(event.target.value)}
            placeholder="Enter city to find available donors"
            className={patientFieldClass}
          />
        </label>
      )}

      {/* list */}
      {providersLoading ? (
        <p className="text-sm text-patient-muted">Loading...</p>
      ) : providersError ? (
        <p className="text-sm font-semibold text-red-600">{providersError}</p>
      ) : providers.length === 0 ? (
        <p className="rounded-xl bg-patient-bg px-4 py-6 text-center text-sm text-patient-muted">
          No {tabLabel} available right now.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {providers.map((provider) => {
            const picked = isBloodProviderChosen(chosen, provider)
            return (
              <button
                key={provider.id}
                type="button"
                disabled={isBusy}
                onClick={() =>
                  dispatch(toggleBloodProvider({ targetType: provider.type, targetId: provider.id, name: provider.name }))
                }
                className={`flex items-start justify-between gap-3 rounded-xl border p-4 text-left ${
                  picked ? "border-patient-primary bg-patient-bg" : "border-patient-border bg-white"
                }`}
              >
                <div>
                  <p className="font-semibold text-patient-navy">{provider.name}</p>
                  {provider.profilePhoto && (
                    <img
                      loading="lazy" // CHANGED
                      src={provider.profilePhoto}
                      alt=""
                      className="mb-2 h-12 w-12 rounded-full object-cover"
                    />
                  )}
                  {provider.city && (
                    <p className="flex items-center gap-1 text-xs text-patient-muted">
                      <MapPin size={12} /> {provider.city}
                    </p>
                  )}
                  {provider.bio && <p className="mt-1 text-xs text-patient-muted">{provider.bio}</p>}
                  {/* donor has no stock (units = null) */}
                  {provider.units !== null && (
                    <p
                      className={`mt-1 flex items-center gap-1 text-xs font-semibold ${
                        provider.units > 0 ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      <Droplet size={12} />
                      {provider.units > 0 ? `${provider.units} unit(s) of ${form.group} available` : `No ${form.group} in stock now`}
                    </p>
                  )}
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                    picked ? "border-patient-primary bg-patient-primary text-white" : "border-patient-border"
                  }`}
                >
                  {picked && <Check size={14} />}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* summary */}
      <div className="flex flex-col gap-3 rounded-xl bg-patient-bg px-4 py-3">
        {chosen.length === 0 ? (
          <p className="text-sm text-patient-muted">Nothing picked yet. You can pick from all three tabs.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {chosen.map((item) => (
              <span
                key={`${item.targetType}-${item.targetId}`}
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-patient-navy"
              >
                {item.name}
                <span className="text-patient-muted">({patientBloodTargetLabels[item.targetType]})</span>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => dispatch(toggleBloodProvider(item))}
                  aria-label={`Remove ${item.name}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* CHANGED: unit charge + provider fee */}
        <div className="flex flex-col gap-1 text-sm text-patient-navy">
          <p className="flex justify-between">
            <span>
              Units: {form.units} × ₹{PATIENT_BLOOD_UNIT_PRICE}
            </span>
            <span>₹{unitTotal}</span>
          </p>
          <p className="flex justify-between">
            <span>
              Providers: {chosen.length} × ₹{PATIENT_BLOOD_FEE}
            </span>
            <span>₹{providerTotal}</span>
          </p>
          <p className="flex justify-between border-t border-patient-border pt-1 font-bold">
            <span>Total</span>
            <span>₹{total}</span>
          </p>
        </div>
        <p className="text-xs text-patient-muted">
          If a provider doesn't accept or doesn't reply in {PATIENT_BLOOD_REPLY_DAYS} days or by your needed date
          (whichever is first), ₹{PATIENT_BLOOD_REFUND} is
          refunded for that provider. If nobody accepts, the ₹{unitTotal} unit charge is refunded too.
        </p>
      </div>

      {payStatus === "verifying" && <p className="text-sm text-patient-muted">Checking your payment...</p>}
      {saveError && <p className="text-sm font-semibold text-red-600">{saveError}</p>}

      <div className="flex justify-end gap-3">
        <button type="button" disabled={isBusy} onClick={() => dispatch(backToBloodFormStep())} className={patientOutlineButtonClass}>
          Back
        </button>
        <button type="button" disabled={isBusy || chosen.length === 0} onClick={payNow} className={patientPrimaryButtonClass}>
          {isBusy ? "Please wait..." : payStatus === "failed" ? "Retry" : `Pay ₹${total} and send`}
        </button>
      </div>
    </div>
  )
}

export default PatientBloodProviderPicker
