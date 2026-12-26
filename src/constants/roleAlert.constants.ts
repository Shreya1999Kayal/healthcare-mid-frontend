import type { AuthRole } from "../types/type/auth.type"

interface RoleAlertTheme {
  card: string
  title: string
  text: string
  cancelButton: string
  confirmButton: string
  toast: string
}

// "!" at the end of a toast class = important. Sonner has its own CSS, so without "!" our colours lose.
const bloodAlertTheme: RoleAlertTheme = {
  card: "border-blood-border bg-white",
  title: "text-blood-navy",
  text: "text-blood-muted",
  cancelButton: "border-blood-border bg-white text-blood-navy hover:bg-blood-bg-soft",
  confirmButton: "bg-blood-primary hover:bg-blood-primary-dark",
  toast: "bg-white! text-blood-navy! border-blood-border! border-l-4! border-l-blood-primary!",
}

// Not logged in
export const publicAlertTheme: RoleAlertTheme = {
  card: "border-medical-border bg-white",
  title: "text-medical-navy",
  text: "text-medical-muted",
  cancelButton: "border-medical-border bg-white text-medical-navy hover:bg-medical-bg",
  confirmButton: "bg-medical-primary hover:bg-medical-primary-dark",
  toast: "bg-white! text-medical-navy! border-medical-border! border-l-4! border-l-medical-primary!",
}

export const roleAlertThemes: Record<AuthRole, RoleAlertTheme> = {
  doctor: {
    card: "border-doctor-border bg-white",
    title: "text-doctor-navy",
    text: "text-doctor-muted",
    cancelButton: "border-doctor-border bg-white text-doctor-navy hover:bg-doctor-bg",
    confirmButton: "bg-doctor-primary hover:bg-doctor-primary-dark",
    toast: "bg-white! text-doctor-navy! border-doctor-border! border-l-4! border-l-doctor-primary!",
  },
  hospital: {
    card: "border-hospital-border bg-white",
    title: "text-hospital-navy",
    text: "text-hospital-muted",
    cancelButton: "border-hospital-border bg-white text-hospital-navy hover:bg-hospital-bg",
    confirmButton: "bg-hospital-primary hover:bg-hospital-primary-dark",
    toast: "bg-white! text-hospital-navy! border-hospital-border! border-l-4! border-l-hospital-primary!",
  },
  patient: {
    card: "border-patient-border bg-white",
    title: "text-patient-navy",
    text: "text-patient-muted",
    cancelButton: "border-patient-border bg-white text-patient-navy hover:bg-patient-bg",
    confirmButton: "bg-patient-primary hover:bg-patient-primary-dark",
    toast: "bg-white! text-patient-navy! border-patient-border! border-l-4! border-l-patient-primary!",
  },
  admin: {
    card: "border-admin-border bg-admin-card",
    title: "text-admin-text",
    text: "text-admin-muted",
    cancelButton: "border-admin-border bg-admin-card text-admin-text hover:bg-admin-bg-soft",
    confirmButton: "bg-admin-primary hover:bg-admin-primary-dark",
    toast: "bg-admin-card! text-admin-text! border-admin-border! border-l-4! border-l-admin-primary!",
  },
  bloodBank: bloodAlertTheme,
  camp: bloodAlertTheme,
  donor: bloodAlertTheme,
}
