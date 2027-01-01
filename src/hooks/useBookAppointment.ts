import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useAppDispatch, useAppSelector } from "./useRedux"
import { handleAuthOpenDialog } from "../store/slice/auth.slice"
import { PATIENT_BASE_PATH } from "../constants/patientConstants/patientDashboard.constants"

// One click function for every "Book appointment" button
export const useBookAppointment = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { isAuthenticate, user } = useAppSelector((state) => state.auth)

  const bookAppointment = () => {
    // not logged in: message + login dialog
    if (!isAuthenticate || !user) {
      toast.info("You need to login to book the appointment")
      dispatch(handleAuthOpenDialog())
      return
    }

    // only patients can book
    if (user.role !== "patient") {
      toast.error("Only patients can book an appointment")
      return
    }

    // logged in patient: Find Doctors page
    navigate(`${PATIENT_BASE_PATH}/findDoctors/${user.id}`)
  }

  return bookAppointment
}
