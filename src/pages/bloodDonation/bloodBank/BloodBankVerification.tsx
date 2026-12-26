import { useEffect } from "react" // CHANGED: useState removed, useEffect for clearing the message
import { useOutletContext } from "react-router-dom"

import { canEditBloodBankVerification, getVerificationConfig } from "../../../services/helper/blood/bloodBankHelper/bloodBankVerification.helper" // CHANGED: added getVerificationConfig
import type { BloodBankOutletContext } from "../../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"
import type { BloodBankDocuments, BloodBankVerificationValues } from "../../../types/type/blood/bloodBankType/BloodBankVerification.type"
import BloodBankStatusBanner from "../../../components/bloodDonation/bloodBank/BloodBankStatusBanner"
import BloodBankVerificationForm from "../../../components/bloodDonation/bloodBank/BloodBankVerificationForm"
import BloodBankVerificationSummary from "../../../components/bloodDonation/bloodBank/BloodBankVerificationSummary"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux" // CHANGED
import { clearBloodBankVerificationMessage, setBloodBankVerificationEditing } from "../../../store/slice/bloodBank.slice" // CHANGED

const BloodBankVerification = () => {
  const { bank, onSubmitVerification } = useOutletContext<BloodBankOutletContext>()
  const verification = bank.verification
  const config = getVerificationConfig(bank.role) // CHANGED: page subtitle for camp or bank
  const isRejected = verification.status === "rejected"

  // CHANGED: editing + message come from the bloodBank slice (no useState)
  const dispatch = useAppDispatch()
  const { verificationEditing, verificationMessage } = useAppSelector((state) => state.bloodBank)

  // CHANGED: Redux keeps the message, so clear it when the user leaves this page
  useEffect(() => {
    return () => {
      dispatch(clearBloodBankVerificationMessage())
    }
  }, [dispatch])

  // A new blood bank sees the form straight away; a rejected one opens it with "Edit and resubmit"
  const showForm =
    verification.status === "not-submitted" || (verificationEditing && canEditBloodBankVerification(verification.status)) // CHANGED: editing -> verificationEditing

  // CHANGED: the slice closes the form and sets the message on success, so only the call is left here
  const submit = async (details: BloodBankVerificationValues, documents: BloodBankDocuments) => {
    await onSubmitVerification(details, documents)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Verification</h1>
        <p className="text-sm text-blood-muted">{config.text.pageSubtitle}</p> {/* CHANGED */}
      </div>

      {verificationMessage && ( // CHANGED: message -> verificationMessage
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {verificationMessage}
        </p>
      )}

      <BloodBankStatusBanner verification={verification} />

      {showForm ? (
        <BloodBankVerificationForm
          verification={verification}
          role={bank.role} // CHANGED
          onSubmit={submit}
          onCancel={isRejected ? () => dispatch(setBloodBankVerificationEditing(false)) : undefined} // CHANGED: was setEditing(false)
        />
      ) : (
        <BloodBankVerificationSummary
          verification={verification}
          role={bank.role} // CHANGED
          onEdit={isRejected ? () => dispatch(setBloodBankVerificationEditing(true)) : undefined} // CHANGED: replaces startEditing (also clears the message)
        />
      )}
    </div>
  )
}

export default BloodBankVerification
