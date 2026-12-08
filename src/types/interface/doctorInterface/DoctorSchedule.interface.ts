// CHANGED: components get data + handlers from the page (Redux), no own useState
import type { DashboardChamber } from "../../type/doctorType/DoctorDashboard.type"
import type {
  DoctorLeave,
  LeaveFieldPayload,
  LeaveFormValues,
  ScheduleFieldPayload,
  ScheduleRequest,
  SlotPreviewResult,
  SpecialFieldPayload,
  SpecialFormValues,
  SpecialSchedule,
  WeekDay,
} from "../../type/doctorType/DoctorSchedule.type"

export interface WeeklyScheduleFormProps {
  form: ScheduleRequest
  isNew: boolean // no schedule yet -> "Add schedule"
  isSaving: boolean
  onToggleDay: (day: WeekDay) => void
  onChange: (field: ScheduleFieldPayload) => void
  onSubmit: () => void
}

export interface SlotPreviewProps {
  preview: SlotPreviewResult | null
  date: string
  isLoading: boolean
  onDateChange: (date: string) => void
}

export interface LeaveManagerProps {
  leaves: DoctorLeave[]
  chambers: DashboardChamber[]
  form: LeaveFormValues
  isSaving: boolean
  onChange: (field: LeaveFieldPayload) => void
  onSubmit: () => void
  onRemove: (leaveId: string) => void
}

export interface SpecialScheduleManagerProps {
  specials: SpecialSchedule[]
  form: SpecialFormValues
  isSaving: boolean
  onChange: (field: SpecialFieldPayload) => void
  onSubmit: () => void
  onRemove: (specialId: string) => void
}
