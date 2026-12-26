import type { RouteObject } from "react-router-dom"
import BloodBankLayout from "../layouts/bloodDonationLayouts/bloodBankLayouts/BloodBankLayout"
import { BLOOD_BANK_BASE_PATH } from "../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import BloodBankDashboard from "../pages/bloodDonation/bloodBank/BloodBankDashboard"
import BloodBankVerification from "../pages/bloodDonation/bloodBank/BloodBankVerification"
import BloodBankProfile from "../pages/bloodDonation/bloodBank/BloodBankProfile"
import BloodInventory from "../pages/bloodDonation/bloodBank/BloodInventory"
import BloodRequests from "../pages/bloodDonation/bloodBank/BloodRequests"
import BloodReviews from "../pages/bloodDonation/bloodBank/BloodReviews"
import BloodReports from "../pages/bloodDonation/bloodBank/BloodReports"
import BloodNotifications from "../pages/bloodDonation/bloodBank/BloodNotifications"
import BloodSettings from "../pages/bloodDonation/bloodBank/BloodSettings"
import CampDonationCamps from "../pages/bloodDonation/bloodCamp/CampDonationCamps"
import CampDonors from "../pages/bloodDonation/bloodCamp/CampDonors"
import CampCollections from "../pages/bloodDonation/bloodCamp/CampCollections" // CHANGED: camp Collections
import CampReports from "../pages/bloodDonation/bloodCamp/CampReports" // CHANGED: camp Reports
import CampProfile from "../pages/bloodDonation/bloodCamp/CampProfile" // CHANGED
import CampSettings from "../pages/bloodDonation/bloodCamp/CampSettings" // CHANGED: camp's own settings
import RoleProtect from "../components/auth/RoleProtect"


// Every section ends with the blood bank id: /bloodDonationDashboard/<section>/:id
// /bloodDonationDashboard alone shows a list of the sample blood banks (see BloodBankLayout)
export const bloodRoutes: RouteObject = {
  path: BLOOD_BANK_BASE_PATH,
  element: (<RoleProtect roles={["bloodBank", "camp"]}><BloodBankLayout /></RoleProtect>), // CHANGED: camp login also lands here (auth.helper)
  children: [
    { path: "dashboard/:id", element: <BloodBankDashboard /> },
    { path: "verification/:id", element: <BloodBankVerification /> },
    { path: "profile/:id", element: <BloodBankProfile /> },
    { path: "campProfile/:id", element: <CampProfile /> }, // CHANGED: camp's own profile
    { path: "inventory/:id", element: <BloodInventory /> },
    { path: "requests/:id", element: <BloodRequests /> },
    { path: "camps/:id", element: <CampDonationCamps /> },
    { path: "donors/:id", element: <CampDonors /> },
    { path: "collections/:id", element: <CampCollections /> }, // CHANGED: camp Collections
    { path: "reviews/:id", element: <BloodReviews /> },
    { path: "reports/:id", element: <BloodReports /> },
    { path: "campReports/:id", element: <CampReports /> }, // CHANGED: camp's own reports
    { path: "notifications/:id", element: <BloodNotifications /> },
    { path: "settings/:id", element: <BloodSettings /> },
    { path: "campSettings/:id", element: <CampSettings /> }, // CHANGED: camp's own settings (no low-stock card)
    
  ],

}