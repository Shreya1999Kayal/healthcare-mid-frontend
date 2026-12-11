import { Navigate, type RouteObject } from "react-router-dom"
import AdminLayout from "../layouts/adminLayouts/AdminLayout"
import { ADMIN_BASE_PATH } from "../constants/adminConstants/adminDashboard.constants"
import AdminVerification from "../pages/admin/AdminVerification" // CHANGED: one page replaces the 4 verification pages
import UserManagement from "../pages/admin/UserManagement"
import DoctorManagement from "../pages/admin/DoctorManagement"
import HospitalManagement from "../pages/admin/HospitalManagement"
import AdminHospitalDetails from "../pages/admin/AdminHospitalDetails" // CHANGED: hospital details page
import AdminDoctorDetails from "../pages/admin/AdminDoctorDetails" // CHANGED: doctor View page
import BloodBankManagement from "../pages/admin/BloodBankManagement"
import DonorManagement from "../pages/admin/DonorManagement"
import AppointmentManagement from "../pages/admin/AppointmentManagement"
import BloodRequestManagement from "../pages/admin/BloodRequestManagement"
import EmergencyManagement from "../pages/admin/EmergencyManagement"
import BedAmbulanceMonitoring from "../pages/admin/BedAmbulanceMonitoring"
import FeedbackReviewManagement from "../pages/admin/FeedbackReviewManagement"
import AdminProfile from "../pages/admin/AdminProfile" // CHANGED: admin Profile page
import AdminDashboard from "../pages/admin/AdminDashboard" // CHANGED: admin Dashboard

// Only one admin, so no :id: /adminDashboard/<section>
// CHANGED: /adminDashboard opens the Dashboard
export const adminRoutes: RouteObject = {
  path: ADMIN_BASE_PATH,
  element: <AdminLayout />,
  children: [
    { index: true, element: <Navigate to="dashboard" replace /> }, // CHANGED: was verification/doctor
    { path: "dashboard", element: <AdminDashboard /> }, // CHANGED: /adminDashboard/dashboard
    { path: "verification", element: <Navigate to="doctor" replace /> }, // CHANGED: group header without role
    { path: "verification/:role", element: <AdminVerification /> }, // CHANGED: one page, role from URL
    // CHANGED: old URLs still work
    { path: "doctorVerification", element: <Navigate to="../verification/doctor" replace /> },
    { path: "hospitalVerification", element: <Navigate to="../verification/hospital" replace /> },
    { path: "bloodBankVerification", element: <Navigate to="../verification/bloodBank" replace /> },
    { path: "donorVerification", element: <Navigate to="../verification/donor" replace /> },
    { path: "users", element: <UserManagement /> },
    { path: "doctors", element: <DoctorManagement /> },
    { path: "doctors/:userId", element: <Navigate to="overview" replace /> }, // CHANGED: no tab -> Overview
    { path: "doctors/:userId/:tab", element: <AdminDoctorDetails /> }, // CHANGED: View page with tabs
    { path: "hospitals", element: <HospitalManagement /> },
    { path: "hospitals/:userId", element: <Navigate to="overview" replace /> }, // CHANGED: no tab -> Overview
    { path: "hospitals/:userId/:tab", element: <AdminHospitalDetails /> }, // CHANGED: View page with tabs
    { path: "bloodBanks", element: <BloodBankManagement /> },
    { path: "donors", element: <DonorManagement /> },
    { path: "appointments", element: <AppointmentManagement /> },
    { path: "bloodRequests", element: <BloodRequestManagement /> },
    { path: "emergency", element: <EmergencyManagement /> },
    { path: "bedsAmbulances", element: <BedAmbulanceMonitoring /> },
    { path: "feedback", element: <FeedbackReviewManagement /> },
    { path: "profile", element: <AdminProfile /> }, // CHANGED: /adminDashboard/profile
  ],
}
