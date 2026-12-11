// CHANGED: removed useState import (no local preferences state any more)
import { useOutletContext } from "react-router-dom"

import type { BloodBankOutletContext } from "../../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"
// CHANGED: removed BloodBankNotificationPreferences type import (type deleted)
// CHANGED: removed initialBloodBankPreferences import (constant deleted)
import BloodBankSettingsSection from "../../../components/bloodDonation/bloodBank/BloodBankSettingsSection"
import BloodBankPasswordForm from "../../../components/bloodDonation/bloodBank/BloodBankPasswordForm"
// CHANGED: removed BloodBankNotificationPreferencesForm import (component deleted)
import LowStockLimitForm from "../../../components/bloodDonation/bloodBank/LowStockLimitForm"

const BloodSettings = () => {
  const { bank, lowStockLimit, onChangeLowStockLimit } = useOutletContext<BloodBankOutletContext>()

  // CHANGED: removed preferences useState (only the Notifications card used it)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Settings</h1>
        {/* CHANGED: "Account, alerts and stock limit" -> "Account and stock limit" (no alerts card now) */}
        <p className="text-sm text-blood-muted">Account and stock limit for {bank.name}.</p>
      </div>

      <BloodBankSettingsSection title="Change password" description="Use a strong password you don't use anywhere else.">
        <BloodBankPasswordForm />
      </BloodBankSettingsSection>

      {/* CHANGED: removed the Notifications section; alerts will live in the Notifications sidebar section */}

      {/* Saved in BloodBankLayout, so Inventory and Dashboard use the new limit straight away */}
      <BloodBankSettingsSection title="Low-stock limit" description="A blood group shows 'Low stock' at or below this many available units.">
        <LowStockLimitForm limit={lowStockLimit} onSave={onChangeLowStockLimit} />
      </BloodBankSettingsSection>
    </div>
  )
}

export default BloodSettings
