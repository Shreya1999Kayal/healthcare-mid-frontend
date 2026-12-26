import type {
  ApiPatientDoctorCard,
  ApiPatientDoctorDetails,
  ApiPatientDoctorReview, // CHANGED
  PatientDoctorFilterOptions,
  PatientDoctorFilters,
  PatientDoctorSlotPreview,
} from "../../type/patientType/PatientDoctor.type"

// CHANGED: new file, Find Doctors state (everything in Redux, no useState)
export interface PatientDoctorState {
  // list page
  doctors: ApiPatientDoctorCard[]
  total: number
  totalPages: number
  searchText: string // what is typed in the box (sent only on Search)
  filters: PatientDoctorFilters // what the API was called with
  filterOptions: PatientDoctorFilterOptions
  isDoctorsLoading: boolean
  doctorsError: string | null

  // details page
  selectedDoctor: ApiPatientDoctorDetails | null
  isDoctorLoading: boolean
  doctorError: string | null
  selectedChamberId: string
  selectedDate: string // yyyy-mm-dd
  slotPreview: PatientDoctorSlotPreview | null
  isSlotsLoading: boolean
  slotsError: string | null
  reviews: ApiPatientDoctorReview[] // CHANGED
  isReviewsLoading: boolean // CHANGED
  reviewsError: string | null // CHANGED
}

export interface PatientDoctorCardProps {
  doctor: ApiPatientDoctorCard
  patientId: string
}
