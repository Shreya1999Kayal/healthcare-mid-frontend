import type { RouteObject } from "react-router-dom"
import PatientLayout from "../layouts/patientLayouts/PatientLayout"
import { PATIENT_BASE_PATH } from "../constants/patientConstants/patientDashboard.constants"
import PatientDashboard from "../pages/patient/PatientDashboard"
import PatientProfile from "../pages/patient/PatientProfile"
import Appointments from "../pages/patient/Appointments"
import MedicalRecords from "../pages/patient/MedicalRecords"
import Prescriptions from "../pages/patient/Prescriptions"
import BloodRequests from "../pages/patient/BloodRequests"
import Favorites from "../pages/patient/Favorites"
import FeedbackReviews from "../pages/patient/FeedbackReviews"
import Notifications from "../pages/patient/Notifications"
import Settings from "../pages/patient/Settings"
import RoleProtect from "../components/auth/RoleProtect"
import PatientFindDoctors from "../pages/patient/PatientFindDoctors" // CHANGED: Find Doctors list
import PatientDoctorDetails from "../pages/patient/PatientDoctorDetails" // CHANGED: one doctor's details
import PatientFollowUps from "../pages/patient/PatientFollowUps" // CHANGED: Follow-ups section
import PatientEmergency from "../pages/patient/PatientEmergency" // CHANGED: Emergency list
import PatientEmergencyDetails from "../pages/patient/PatientEmergencyDetails" // CHANGED: one hospital's emergency details
import PatientFindHospitals from "../pages/patient/PatientFindHospitals" // CHANGED: Find Hospitals list
import PatientHospitalDetails from "../pages/patient/PatientHospitalDetails" // CHANGED: one hospital's details
import PatientPayments from "../pages/patient/PatientPayments" // CHANGED: Payments section

// Every section ends with the patient id: /patientDashboard/<section>/:id
// /patientDashboard alone shows a list of the sample patients (see PatientLayout)
export const patientRoutes: RouteObject = {
  path: PATIENT_BASE_PATH,
  element: (<RoleProtect roles={["patient"]}><PatientLayout /></RoleProtect>),
  children: [
    { path: "dashboard/:id", element: <PatientDashboard /> },
    { path: "profile/:id", element: <PatientProfile /> },
    { path: "findDoctors/:id", element: <PatientFindDoctors /> }, // CHANGED
    { path: "findDoctors/:id/doctor/:doctorId", element: <PatientDoctorDetails /> }, // CHANGED: :id = patient, :doctorId = Doctor _id
    { path: "findHospitals/:id", element: <PatientFindHospitals /> }, // CHANGED
    { path: "findHospitals/:id/hospital/:hospitalId", element: <PatientHospitalDetails /> }, // CHANGED: :hospitalId = Hospital _id
    { path: "appointments/:id", element: <Appointments /> },
    { path: "payments/:id", element: <PatientPayments /> }, // CHANGED
    { path: "records/:id", element: <MedicalRecords /> },
    { path: "prescriptions/:id", element: <Prescriptions /> },
    { path: "followUps/:id", element: <PatientFollowUps /> }, // CHANGED
    { path: "emergency/:id", element: <PatientEmergency /> }, // CHANGED
    { path: "emergency/:id/hospital/:hospitalId", element: <PatientEmergencyDetails /> }, // CHANGED: :id = patient, :hospitalId = Hospital _id
    { path: "bloodRequests/:id", element: <BloodRequests /> },
    { path: "favorites/:id", element: <Favorites /> },
    { path: "reviews/:id", element: <FeedbackReviews /> },
    { path: "notifications/:id", element: <Notifications /> },
    { path: "settings/:id", element: <Settings /> },
  ],
}
