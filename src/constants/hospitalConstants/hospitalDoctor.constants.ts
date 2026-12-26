import { departmentNameOptions } from "./hospitalDepartment.constants"
import type { HospitalStatusStyle } from "../../types/type/hospitalType/HospitalDashboard.type" // CHANGED
import type { HospitalDoctorLinkStatus } from "../../types/type/hospitalType/HospitalDoctor.type" // CHANGED
import type { AppointmentDoctor } from "../../types/type/hospitalType/HospitalAppointment.type" // CHANGED

// CHANGED: mock hospitalDoctors, form fields and availability removed - doctors come from the API
export const ALL_OPTION = "all"

// CHANGED: kept ONLY for the Appointments section (still mock until its API is built) - the Doctors section does not use these
export const doctorDepartmentOptions = departmentNameOptions

export const hospitalDoctors: AppointmentDoctor[] = [
  {
    id: "hd1", name: "Dr. Leslie Alexander", doctorCode: "SEVA-DOC-1001", speciality: "General Physician",
    department: "General Medicine", qualification: "MBBS, MD", experience: 12, phone: "+91 98300 55555",
    fee: 800, timings: "Mon to Sat, 9 AM to 1 PM", availability: "available",
  },
  {
    id: "hd2", name: "Dr. Amit Roy", doctorCode: "SEVA-DOC-1010", speciality: "Interventional cardiology",
    department: "Cardiology", qualification: "MBBS, MD, DM", experience: 18, phone: "+91 98310 11223",
    fee: 1500, timings: "Mon, Wed, Fri, 10 AM to 2 PM", availability: "available",
  },
  {
    id: "hd3", name: "Dr. Kavita Shah", doctorCode: "SEVA-DOC-1015", speciality: "Child specialist",
    department: "Paediatrics", qualification: "MBBS, MD", experience: 9, phone: "+91 98311 44556",
    fee: 700, timings: "Mon to Fri, 10 AM to 4 PM", availability: "on-leave",
  },
  {
    id: "hd4", name: "Dr. Rakesh Jain", doctorCode: "SEVA-DOC-1021", speciality: "Joint replacement",
    department: "Orthopaedics", qualification: "MBBS, MS", experience: 14, phone: "+91 98312 77889",
    fee: 1200, timings: "Tue, Thu, Sat, 11 AM to 3 PM", availability: "available",
  },
  {
    id: "hd5", name: "Dr. Nisha Verma", doctorCode: "SEVA-DOC-1033", speciality: "Skin and hair",
    department: "Dermatology", qualification: "MBBS, MD", experience: 6, phone: "+91 98313 99001",
    fee: 600, timings: "Sat, 10 AM to 1 PM", availability: "off-duty",
  },
  {
    id: "hd6", name: "Dr. Sourav Pal", doctorCode: "SEVA-DOC-1040", speciality: "Heart failure",
    department: "Cardiology", qualification: "MBBS, MD", experience: 7, phone: "+91 98314 22334",
    fee: 1000, timings: "Tue, Thu, 4 PM to 8 PM", availability: "available",
  },
]

// CHANGED: badge on the Requests card
export const doctorRequestStatusStyles: Record<HospitalDoctorLinkStatus, HospitalStatusStyle> = {
  pending: { label: "Waiting for admin", className: "bg-amber-50 text-amber-700" },
  approved: { label: "Approved", className: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "Rejected", className: "bg-red-50 text-red-600" },
}
