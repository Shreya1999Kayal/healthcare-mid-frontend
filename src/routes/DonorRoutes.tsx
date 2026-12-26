import type { RouteObject } from "react-router-dom"
import DonorLayout from "../layouts/bloodDonationLayouts/bloodDonorLayouts/DonorLayout"
import DonorDashboard from "../pages/bloodDonation/bloodDonor/DonorDashboard"
import DonorVerification from "../pages/bloodDonation/bloodDonor/DonorVerification"
import DonorProfile from "../pages/bloodDonation/bloodDonor/DonorProfile"
import DonationHistory from "../pages/bloodDonation/bloodDonor/DonationHistory"
import CampInvites from "../pages/bloodDonation/bloodDonor/CampInvites"
import DonorPatientRequests from "../pages/bloodDonation/bloodDonor/DonorPatientRequests"
import DonorReviews from "../pages/bloodDonation/bloodDonor/DonorReviews"
import DonorSettings from "../pages/bloodDonation/bloodDonor/DonorSettings"
import DonorNotifications from "../pages/bloodDonation/bloodDonor/DonorNotifications"
import { DONOR_BASE_PATH } from "../constants/blood/donorConstants/donorDashboard.constants"
import RoleProtect from "../components/auth/RoleProtect"

// Dashboard sections use the authenticated user's id in the URL.
export const donorRoutes: RouteObject = {
  path: DONOR_BASE_PATH,
  element: (<RoleProtect roles={["donor"]}><DonorLayout /></RoleProtect>), 
  children: [
    { path: "dashboard/:id", element: <DonorDashboard /> },
    { path: "verification/:id", element: <DonorVerification /> },
    { path: "profile/:id", element: <DonorProfile /> },
    { path: "records/:id", element: <DonationHistory /> },
    { path: "camp-invites/:id", element: <CampInvites /> },
    { path: "patient-requests/:id", element: <DonorPatientRequests /> },
    { path: "reviews/:id", element: <DonorReviews /> },
    { path: "notifications/:id", element: <DonorNotifications /> },
    { path: "settings/:id", element: <DonorSettings /> },
  ],
}


