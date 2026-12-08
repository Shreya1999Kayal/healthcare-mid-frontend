import { patientCardClass } from "../../constants/patientConstants/patientDashboard.constants"
import type { PatientSettingsSectionProps } from "../../types/interface/patientInterface/PatientSettings.interface"

// CHANGED: new file, same as doctor SettingsSection with patient colours
const PatientSettingsSection = ({ title, description, children }: PatientSettingsSectionProps) => {
  return (
    <section className={`${patientCardClass} grid gap-5 lg:grid-cols-[16rem_1fr]`}>
      <div>
        <h2 className="text-lg font-bold text-patient-navy">{title}</h2>
        <p className="text-sm text-patient-muted">{description}</p>
      </div>
      <div>{children}</div>
    </section>
  )
}

export default PatientSettingsSection
