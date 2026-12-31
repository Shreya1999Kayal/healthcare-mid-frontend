import { combineReducers, configureStore, type UnknownAction } from "@reduxjs/toolkit" // CHANGED
import authReducer, { clearAuthState, logoutUseThunk } from "./slice/auth.slice" // CHANGED
import confirmReducer from "./slice/confirm.slice" // CHANGED: confirm dialog state
import hospitalReducer from "./slice/hospital.slice"
import adminReducer from "./slice/admin.slice"
import adminHospitalReducer from "./slice/adminHospital.slice"
import doctorReducer from "./slice/doctor.slice" // CHANGED: doctor application
import adminHospitalDetailsReducer from "./slice/adminHospitalDetails.slice" // CHANGED: admin hospital details page
import adminDoctorReducer from "./slice/adminDoctor.slice" // CHANGED: admin doctor list
import adminDoctorDetailsReducer from "./slice/adminDoctorDetails.slice" // CHANGED: admin doctor View page
import adminUserReducer from "./slice/adminUser.slice" // CHANGED: admin Users page
import adminAppointmentReducer from "./slice/adminAppointment.slice" // CHANGED: admin Appointments page
import adminEmergencyReducer from "./slice/adminEmergency.slice" // CHANGED: admin Emergency page
import adminFeedbackReducer from "./slice/adminFeedback.slice" // CHANGED: admin Feedback and reviews page
import adminBedAmbulanceReducer from "./slice/adminBedAmbulance.slice" // CHANGED: admin Beds and ambulances page
import adminBloodBankReducer from "./slice/adminBloodBank.slice" // CHANGED: admin Blood banks page
import adminDonorReducer from "./slice/adminDonor.slice" // CHANGED: admin Donors page
import adminBloodRequestReducer from "./slice/adminBloodRequest.slice" // CHANGED: admin Blood requests page
import adminProfileReducer from "./slice/adminProfile.slice" // CHANGED: admin Profile page
import adminDashboardReducer from "./slice/adminDashboard.slice" // CHANGED: admin Dashboard
import hospitalDoctorReducer from "./slice/hospitalDoctor.slice" // CHANGED: hospital's own doctors
import patientReducer from "./slice/patient.slice" // CHANGED: patient profile
import patientDoctorReducer from "./slice/patientDoctor.slice" // CHANGED: patient Find Doctors
import patientAppointmentReducer from "./slice/patientAppointment.slice" // CHANGED: patient My Appointments
import patientDashboardReducer from "./slice/patientDashboard.slice" // CHANGED: patient Dashboard counts
import patientPaymentReducer from "./slice/patientPayment.slice" // CHANGED: booking payment
import patientFollowUpReducer from "./slice/patientFollowUp.slice" // CHANGED: patient Follow-ups
import patientEmergencyReducer from "./slice/patientEmergency.slice" // CHANGED: patient Emergency
import patientHospitalReducer from "./slice/patientHospital.slice" // CHANGED: patient Find Hospitals
import patientMedicalRecordReducer from "./slice/patientMedicalRecord.slice" // CHANGED: patient Medical Records
import patientReviewReducer from "./slice/patientReview.slice" // CHANGED: patient Reviews
import patientSettingsReducer from "./slice/patientSettings.slice" // CHANGED: patient Settings
import patientPrescriptionReducer from "./slice/patientPrescription.slice" // CHANGED: patient Prescriptions
import patientPaymentHistoryReducer from "./slice/patientPaymentHistory.slice" // CHANGED: Payments history + receipt
import patientNotificationReducer from "./slice/patientNotification.slice" // CHANGED: patient Notifications
import patientFavoriteReducer from "./slice/patientFavorite.slice" // CHANGED: patient Saved
import patientBloodRequestReducer from "./slice/patientBloodRequest.slice" // CHANGED: patient Blood requests
import hospitalSettingsReducer from "./slice/hospitalSettings.slice" // CHANGED: hospital Settings
import hospitalAppointmentReducer from "./slice/hospitalAppointment.slice" // CHANGED: hospital Appointments
import hospitalReviewReducer from "./slice/hospitalReview.slice" // CHANGED: hospital Reviews (read-only)
import hospitalReportReducer from "./slice/hospitalReport.slice" // CHANGED: hospital Reports (read-only)
import hospitalPatientRecordReducer from "./slice/hospitalPatientRecord.slice" // CHANGED: hospital Patient records
import hospitalNotificationReducer from "./slice/hospitalNotification.slice" // CHANGED: hospital Notifications
import doctorAppointmentReducer from "./slice/doctorAppointment.slice" 
import doctorQueueReducer from "./slice/doctorQueue.slice" //  doctor Queue
import doctorPatientReducer from "./slice/doctorPatient.slice" // CHANGED: doctor Patients
import doctorConsultationReducer from "./slice/doctorConsultation.slice" // CHANGED: doctor Consultations
import doctorPrescriptionReducer from "./slice/doctorPrescription.slice" // CHANGED: doctor Prescriptions
import doctorNotificationReducer from "./slice/doctorNotification.slice" // CHANGED: doctor Notifications
import doctorFollowUpReducer from "./slice/doctorFollowUp.slice" // CHANGED: doctor Follow-ups
import doctorReviewReducer from "./slice/doctorReview.slice" // CHANGED: doctor Reviews (read-only)
import doctorDashboardReducer from "./slice/doctorDashboard.slice" // CHANGED: doctor Dashboard
import patientEmergencyRequestReducer from "./slice/patientEmergencyRequest.slice" // CHANGED: patient ER requests + tracking
import hospitalEmergencyRequestReducer from "./slice/hospitalEmergencyRequest.slice" // CHANGED: hospital incoming requests
import trackReducer from "./slice/track.slice" // CHANGED: public driver page
import bloodBankReducer from "./slice/bloodBank.slice" // CHANGED: blood bank / camp
import bloodInventoryReducer from "./slice/bloodInventory.slice" // CHANGED: blood bank / camp inventory
import bloodRequestReducer from "./slice/bloodRequest.slice" // CHANGED: blood bank requests
import bloodBankPatientRequestReducer from "./slice/bloodBankPatientRequest.slice" // CHANGED: patient -> blood bank requests
import hospitalBloodRequestReducer from "./slice/hospitalBloodRequest.slice" // CHANGED: hospital blood requests
import hospitalPatientBloodRequestReducer from "./slice/hospitalPatientBloodRequest.slice" // CHANGED: patient -> hospital blood requests
import bloodReportReducer from "./slice/bloodReport.slice" // CHANGED: blood bank reports
import bloodBankNotificationReducer from "./slice/bloodBankNotification.slice" // CHANGED: blood bank Notifications
import bloodBankReviewReducer from "./slice/bloodBankReview.slice" // CHANGED: blood bank / camp Reviews (read-only)
import bloodBankSettingsReducer from "./slice/bloodBankSettings.slice" // CHANGED: blood bank / camp change password
import campProfileReducer from "./slice/campProfile.slice" // CHANGED: camp Profile
import campEventReducer from "./slice/campEvent.slice" // CHANGED: camp Donation camps
import campDonorReducer from "./slice/campDonor.slice" // CHANGED: camp Donors
import campCollectionReducer from "./slice/campCollection.slice" // CHANGED: camp Collections
import campReportReducer from "./slice/campReport.slice" // CHANGED: camp Reports
import campDashboardReducer from "./slice/campDashboard.slice" // CHANGED: camp Dashboard (stats + charts)
import bloodBankHandoverReducer from "./slice/bloodBankHandover.slice" // CHANGED: blood bank accepts camp handovers
import donorVerificationReducer from "./slice/donorVerification.slice"
import donorDashboardReducer from "./slice/donorDashboard.slice"
import donorProfileReducer from "./slice/donorProfile.slice"
import donorDonationRecordReducer from "./slice/donorDonationRecord.slice"
import donorCampInviteReducer from "./slice/donorCampInvite.slice"
import donorPatientRequestReducer from "./slice/donorPatientRequest.slice"
import publicCampReducer from "./slice/publicCamp.slice" // CHANGED
import publicBloodReducer from "./slice/publicBlood.slice" // CHANGED
import donorReviewReducer from "./slice/donorReview.slice"
import campReviewReducer from "./slice/campReview.slice" // CHANGED
import donorNotificationReducer from "./slice/donorNotification.slice"
import donorSettingsReducer from "./slice/donorSettings.slice"


// CHANGED: same reducers, now in one combined reducer
const appReducer = combineReducers({
  auth: authReducer,
  confirm: confirmReducer, // CHANGED: so ConfirmDialog can read it
  hospital: hospitalReducer,
  admin: adminReducer,
  adminHospital: adminHospitalReducer,
  adminHospitalDetails: adminHospitalDetailsReducer, // CHANGED
  doctor: doctorReducer, // CHANGED
  adminDoctor: adminDoctorReducer, // CHANGED
  adminDoctorDetails: adminDoctorDetailsReducer, // CHANGED
  adminUser: adminUserReducer, // CHANGED
  adminAppointment: adminAppointmentReducer, // CHANGED
  adminEmergency: adminEmergencyReducer, // CHANGED
  adminFeedback: adminFeedbackReducer, // CHANGED
  adminBedAmbulance: adminBedAmbulanceReducer, // CHANGED
  adminBloodBank: adminBloodBankReducer, // CHANGED
  adminDonor: adminDonorReducer, // CHANGED
  adminBloodRequest: adminBloodRequestReducer, // CHANGED
  adminProfile: adminProfileReducer, // CHANGED
  adminDashboard: adminDashboardReducer, // CHANGED
  hospitalDoctor: hospitalDoctorReducer, // CHANGED
  patient: patientReducer, // CHANGED
  patientDoctor: patientDoctorReducer, // CHANGED: Find Doctors list + details
  patientAppointment: patientAppointmentReducer, // CHANGED: My Appointments list, cancel, reschedule
  patientDashboard: patientDashboardReducer, // CHANGED: Dashboard counts + next + recent
  patientPayment: patientPaymentReducer, // CHANGED: Razorpay booking payment
  patientFollowUp: patientFollowUpReducer, // CHANGED: Follow-ups list
  patientEmergency: patientEmergencyReducer, // CHANGED: Emergency list + details (read-only)
  patientHospital: patientHospitalReducer, // CHANGED: Find Hospitals list + details
  patientMedicalRecord: patientMedicalRecordReducer, // CHANGED: Medical Records list, upload, edit, delete
  patientReview: patientReviewReducer, // CHANGED: Reviews (eligible appointments + my reviews)
  patientSettings: patientSettingsReducer, // CHANGED: password + preferences
  patientPrescription: patientPrescriptionReducer, // CHANGED: Prescriptions list (read-only)
  patientPaymentHistory: patientPaymentHistoryReducer, // CHANGED: Payments sidebar section
  patientNotification: patientNotificationReducer, // CHANGED: Notifications list + bell count
  patientFavorite: patientFavoriteReducer, // CHANGED: Saved list + heart buttons
  patientBloodRequest: patientBloodRequestReducer, // CHANGED: Blood requests list, send, cancel
  hospitalSettings: hospitalSettingsReducer, // CHANGED: hospital password + preferences
  hospitalAppointment: hospitalAppointmentReducer, // CHANGED: hospital Appointments (read-only)
  hospitalReview: hospitalReviewReducer, // CHANGED: hospital Reviews (read-only)
  hospitalReport: hospitalReportReducer, // CHANGED: hospital Reports (read-only)
  hospitalPatientRecord: hospitalPatientRecordReducer, // CHANGED
  hospitalNotification: hospitalNotificationReducer, //  hospital Notifications list + bell count
  doctorAppointment: doctorAppointmentReducer, //  doctor Appointments list + status
  doctorQueue: doctorQueueReducer, // CHANGED: doctor Queue (today)
  doctorPatient: doctorPatientReducer, // CHANGED: doctor Patients list + View
  doctorConsultation: doctorConsultationReducer, // CHANGED: today's patients + notes
  doctorPrescription: doctorPrescriptionReducer, // CHANGED: list + write prescription
  doctorNotification: doctorNotificationReducer, // CHANGED: doctor Notifications list + bell count
  doctorFollowUp: doctorFollowUpReducer, // CHANGED: doctor Follow-ups
  doctorReview: doctorReviewReducer, // CHANGED: doctor Reviews (read-only)
  doctorDashboard: doctorDashboardReducer, // CHANGED
  patientEmergencyRequest: patientEmergencyRequestReducer, // CHANGED
  hospitalEmergencyRequest: hospitalEmergencyRequestReducer, // CHANGED
  track: trackReducer, // CHANGED
  bloodBank: bloodBankReducer, // CHANGED: blood bank / camp verification
  bloodInventory: bloodInventoryReducer, // CHANGED: blood bank / camp inventory
  bloodRequest: bloodRequestReducer, // CHANGED
  bloodBankPatientRequest: bloodBankPatientRequestReducer, // CHANGED
  hospitalBloodRequest: hospitalBloodRequestReducer, // CHANGED
  hospitalPatientBloodRequest: hospitalPatientBloodRequestReducer, // CHANGED
  bloodReport: bloodReportReducer, // CHANGED
  bloodBankNotification: bloodBankNotificationReducer, // CHANGED: list + bell count + live socket items
  bloodBankReview: bloodBankReviewReducer, // CHANGED: blood bank / camp Reviews (read-only)
  bloodBankSettings: bloodBankSettingsReducer, // CHANGED: blood bank / camp change password
  campProfile: campProfileReducer, // CHANGED: camp Profile
  campEvent: campEventReducer, // CHANGED: camp Donation camps
  campDonor: campDonorReducer, // CHANGED: camp Donors
  campCollection: campCollectionReducer, // CHANGED: camp Collections
  campReport: campReportReducer, // CHANGED: camp Reports
  campDashboard: campDashboardReducer, // CHANGED: camp Dashboard (stats + charts)
  bloodBankHandover: bloodBankHandoverReducer, // CHANGED: blood bank Camp handovers
  donorVerification: donorVerificationReducer,
  donorDashboard: donorDashboardReducer,
  donorProfile: donorProfileReducer,
  donorCampInvites: donorCampInviteReducer,
  donorDonationRecords: donorDonationRecordReducer,
  donorPatientRequests: donorPatientRequestReducer,
  publicCamp: publicCampReducer, // CHANGED: public Blood page camps
  publicBlood: publicBloodReducer, // CHANGED: public blood banks, donors, Home counts
  donorReviews: donorReviewReducer,
  campReview: campReviewReducer, // CHANGED: donor / blood bank writes camp reviews
  donorNotifications: donorNotificationReducer,
  donorSettings: donorSettingsReducer,
})

type AppState = ReturnType<typeof appReducer>

// CHANGED: logout or password change -> keep only auth, every other slice starts empty again
const rootReducer = (state: AppState | undefined, action: UnknownAction) => {
  if (state && (logoutUseThunk.fulfilled.match(action) || clearAuthState.match(action))) {
    return appReducer({ auth: state.auth } as AppState, action)
  }
  return appReducer(state, action)
}

const store = configureStore({ reducer: rootReducer }) // CHANGED

export default store



