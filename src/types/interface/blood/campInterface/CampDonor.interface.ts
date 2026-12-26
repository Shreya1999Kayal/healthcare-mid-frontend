import type {
  CampDonorFilter,
  CampDonorRow,
  CampDonorTypeFilter,
  CampEligibleDonor,
  CampMarkStatus,
  CampOutsiderErrors,
  CampOutsiderValues,
} from "../../../type/blood/campType/CampDonor.type"

// CHANGED: slice state (replaces every useState in CampDonors)
export interface CampDonorState {
  rows: CampDonorRow[]
  selectedCampId: string // "all" or a camp id
  search: string
  group: string
  filter: CampDonorFilter
  typeFilter: CampDonorTypeFilter
  outsiderOpen: boolean
  outsiderForm: CampOutsiderValues
  outsiderErrors: CampOutsiderErrors
  inviteOpen: boolean
  inviteGroup: string
  eligible: CampEligibleDonor[]
  selectedDonorIds: string[]
  markTarget: CampDonorRow | null
  markStatus: CampMarkStatus
  markUnits: string
  markReason: string
  modalError: string
  isLoading: boolean
  isError: string | null
}

export interface CampDonorTableProps {
  rows: CampDonorRow[]
  showCamp: boolean // "All camps" -> show the camp column
  onMark: (row: CampDonorRow) => void
  onRemove: (row: CampDonorRow) => void
  onChangeUnits: (row: CampDonorRow) => void // CHANGED
}

// CampDonationModal is now the mark-status modal
export interface CampDonationModalProps {
  donor: CampDonorRow
  status: CampMarkStatus
  units: string
  reason: string
  error: string
  isLoading: boolean
  onStatus: (value: CampMarkStatus) => void
  onUnits: (value: string) => void
  onReason: (value: string) => void
  onSave: () => void
  onClose: () => void
}

export interface CampOutsiderModalProps {
  form: CampOutsiderValues
  errors: CampOutsiderErrors
  isLoading: boolean
  onChange: (name: keyof CampOutsiderValues, value: string) => void
  onSave: () => void
  onClose: () => void
}

export interface CampInviteModalProps {
  group: string
  donors: CampEligibleDonor[]
  selectedIds: string[]
  isLoading: boolean
  onGroup: (value: string) => void
  onToggle: (userId: string) => void
  onSave: () => void
  onClose: () => void
}
