import type {
  ApplicationDocumentConfig,
  ApplicationDocumentKey,
  ApplicationDocuments,
  ApplicationFile,
  ApplicationFormValues,
  ApplicationStatus,
  DoctorApplication,
} from "../../type/doctorType/DoctorApplication.type"
import type { DoctorProfileDetails } from "../../type/doctorType/DoctorProfile.type" // CHANGED
import type { DoctorSettings } from "../../type/doctorType/DoctorSettings.type" // CHANGED
import type { ChamberFormValues, DoctorChamber, HospitalOption } from "../../type/doctorType/DoctorChambers.type" // CHANGED
import type { ChamberSchedule, DoctorLeave, LeaveFormValues, ScheduleRequest, SlotPreviewResult, SpecialFormValues, SpecialSchedule } from "../../type/doctorType/DoctorSchedule.type" // CHANGED

export interface ApplicationStatusBannerProps {
  application: DoctorApplication
}

export interface ApplicationFormProps {
  application: DoctorApplication
  onSubmit: (details: ApplicationFormValues, documents: ApplicationDocuments) => void
  onCancel?: () => void
}

export interface ApplicationFileFieldProps {
  config: ApplicationDocumentConfig
  file: ApplicationFile
  error?: string
  onPick: (key: ApplicationDocumentKey, file: File) => void
}

export interface ApplicationSummaryProps {
  application: DoctorApplication
  onEdit?: () => void
}

export interface LockedSectionProps {
  doctorId: string
  status: ApplicationStatus
}

// CHANGED: Redux state of the doctor slice (application + profile)
export interface DoctorState {
  application: DoctorApplication | null
  isLoading: boolean
  isError: string | null

  // CHANGED: profile has its own flags so the application loader is not affected
  profile: DoctorProfileDetails | null
  isProfileLoading: boolean
  isProfileSaving: boolean
  isPhotoLoading: boolean
  profileError: string | null

  // CHANGED: settings have their own flags too
  settings: DoctorSettings | null
  isSettingsLoading: boolean
  isSettingsSaving: boolean
  isPasswordSaving: boolean
  settingsError: string | null

  // CHANGED: chambers have their own flags too; form/open/editing kept in Redux (no useState)
  chambers: DoctorChamber[]
  hospitalOptions: HospitalOption[]
  isChambersLoading: boolean
  isChamberSaving: boolean
  chamberError: string | null
  chamberMessage: string
  isChamberFormOpen: boolean
  editingChamberId: string | null // null = adding a new chamber
  chamberForm: ChamberFormValues

  // CHANGED: schedule and slots of the chosen chamber; forms kept in Redux (no useState)
  scheduleChamberId: string // chamber whose data is loaded now
  schedule: ChamberSchedule | null // null = weekly schedule not set yet
  leaves: DoctorLeave[]
  specials: SpecialSchedule[]
  slotPreview: SlotPreviewResult | null
  previewDate: string
  scheduleForm: ScheduleRequest
  leaveForm: LeaveFormValues
  specialForm: SpecialFormValues
  isScheduleLoading: boolean
  isScheduleSaving: boolean
  isSlotsLoading: boolean
  scheduleError: string | null
  scheduleMessage: string
}
