import { configureStore } from "@reduxjs/toolkit"
import authReducer from "./slice/auth.slice"
import hospitalReducer from "./slice/hospital.slice"
import adminReducer from "./slice/admin.slice"
import adminHospitalReducer from "./slice/adminHospital.slice"
import doctorReducer from "./slice/doctor.slice" // CHANGED: doctor application
import adminHospitalDetailsReducer from "./slice/adminHospitalDetails.slice" // CHANGED: admin hospital details page
import adminDoctorReducer from "./slice/adminDoctor.slice" // CHANGED: admin doctor list
import adminDoctorDetailsReducer from "./slice/adminDoctorDetails.slice" // CHANGED: admin doctor View page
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
import hospitalSettingsReducer from "./slice/hospitalSettings.slice" // CHANGED: hospital Settings
import hospitalAppointmentReducer from "./slice/hospitalAppointment.slice" // CHANGED: hospital Appointments
import hospitalReviewReducer from "./slice/hospitalReview.slice" // CHANGED: hospital Reviews (read-only)
import hospitalNotificationReducer from "./slice/hospitalNotification.slice" // CHANGED: hospital Notifications
import doctorAppointmentReducer from "./slice/doctorAppointment.slice" 
import doctorQueueReducer from "./slice/doctorQueue.slice" //  doctor Queue
import doctorPatientReducer from "./slice/doctorPatient.slice" // CHANGED: doctor Patients
import doctorConsultationReducer from "./slice/doctorConsultation.slice" // CHANGED: doctor Consultations
import doctorPrescriptionReducer from "./slice/doctorPrescription.slice" // CHANGED: doctor Prescriptions
import doctorNotificationReducer from "./slice/doctorNotification.slice" // CHANGED: doctor Notifications
import doctorFollowUpReducer from "./slice/doctorFollowUp.slice" // CHANGED: doctor Follow-ups
import patientEmergencyRequestReducer from "./slice/patientEmergencyRequest.slice" // CHANGED: patient ER requests + tracking
import hospitalEmergencyRequestReducer from "./slice/hospitalEmergencyRequest.slice" // CHANGED: hospital incoming requests
import trackReducer from "./slice/track.slice" // CHANGED: public driver page


const store = configureStore({
  reducer: {
    auth: authReducer,
    hospital: hospitalReducer,
    admin: adminReducer,
    adminHospital: adminHospitalReducer,
    adminHospitalDetails: adminHospitalDetailsReducer, // CHANGED
    doctor: doctorReducer, // CHANGED
    adminDoctor: adminDoctorReducer, // CHANGED
    adminDoctorDetails: adminDoctorDetailsReducer, // CHANGED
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
    hospitalSettings: hospitalSettingsReducer, // CHANGED: hospital password + preferences
    hospitalAppointment: hospitalAppointmentReducer, // CHANGED: hospital Appointments (read-only)
    hospitalReview: hospitalReviewReducer, // CHANGED: hospital Reviews (read-only)
    hospitalNotification: hospitalNotificationReducer, //  hospital Notifications list + bell count
    doctorAppointment: doctorAppointmentReducer, //  doctor Appointments list + status
    doctorQueue: doctorQueueReducer, // CHANGED: doctor Queue (today)
    doctorPatient: doctorPatientReducer, // CHANGED: doctor Patients list + View
    doctorConsultation: doctorConsultationReducer, // CHANGED: today's patients + notes
    doctorPrescription: doctorPrescriptionReducer, // CHANGED: list + write prescription
    doctorNotification: doctorNotificationReducer, // CHANGED: doctor Notifications list + bell count
    doctorFollowUp: doctorFollowUpReducer, // CHANGED: doctor Follow-ups
    patientEmergencyRequest: patientEmergencyRequestReducer, // CHANGED
    hospitalEmergencyRequest: hospitalEmergencyRequestReducer, // CHANGED
    track: trackReducer, // CHANGED
  },
})

export default store
