import { createBrowserRouter } from "react-router-dom";
import PublicWrapper from "../layouts/publicLayouts/publicWrapper";
import NotFound from "../pages/public/NotFound";
import Home from "../pages/public/Home";
import DoctorSearch from "../pages/public/DoctorSearch";
import DoctorDetails from "../pages/public/DoctorDetails";
import HospitalSearch from "../pages/public/HospitalSearch";
import HospitalDetails from "../pages/public/HospitalDetails";
import BloodSearch from "../pages/public/BloodSearch";
import Services from "../pages/public/Services";
import About from "../pages/public/About";
import Contact from "../pages/public/Contact";
import { doctorRoutes } from "./DoctorRoutes";
import { hospitalRoutes } from "./HospitalRoutes";
import { bloodRoutes } from "./BloodRoutes";
import { donorRoutes } from "./DonorRoutes";
import { adminRoutes } from "./AdminRoutes";
import { patientRoutes } from "./PatientRoutes";
import AuthenticationProtect from "../components/auth/AuthenticationProtect";
import AdminProtect from "../components/auth/AdminProtect";
// CHANGED: removed -> import AdminLogin from "../pages/admin/AdminLogin";
// CHANGED: removed -> import { ADMIN_LOGIN_PATH } from "../constants/authConstants/auth.constants";
import AmbulanceTrack from "../pages/public/AmbulanceTrack"; // CHANGED: driver link (public, no navbar)





 
const Routes = createBrowserRouter([
  {
    element: <PublicWrapper />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/services", element: <Services /> },
      { path: "/doctors", element: <DoctorSearch /> },
      { path: "/doctors/:id", element: <DoctorDetails /> },
      { path: "/hospitals", element: <HospitalSearch /> },
      { path: "/hospitals/:id", element: <HospitalDetails /> },
      { path: "/blood", element: <BloodSearch /> },
       { path: "/about", element: <About /> }, 
       { path: "/contact", element: <Contact /> },
       
    
      
    ],
  },
  {
    element: <AuthenticationProtect />,
    children: [doctorRoutes, hospitalRoutes, bloodRoutes, donorRoutes, patientRoutes],
  },
  // CHANGED: removed -> { path: ADMIN_LOGIN_PATH, element: <AdminLogin /> },

  // CHANGED: admin dashboard only for the logged in admin (was open to everyone)
  {
    element: <AdminProtect />,
    children: [adminRoutes],
  },

  // CHANGED: ambulance driver opens this from WhatsApp (no login)
  { path: "/track/:token", element: <AmbulanceTrack /> },

  { path: "*", element: <NotFound /> },
 
])

export default Routes

