import type { HospitalDoctor } from "../../../types/type/hospitalType/HospitalDoctor.type"

// CHANGED: whole file replaced - form helpers removed (doctors are not typed in any more)

// "Dr. Amit Roy" -> "AR"
export const getDoctorInitials = (name: string) =>
  name
    .replace(/^Dr\.?\s+/i, "")
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase()

// Search on name, doctor ID or specialisation
export const filterHospitalDoctors = (doctors: HospitalDoctor[], search: string) => {
  const text = search.trim().toLowerCase()
  if (!text) return doctors

  return doctors.filter(
    (doctor) =>
      doctor.name.toLowerCase().includes(text) ||
      doctor.doctorCode.toLowerCase().includes(text) ||
      doctor.specialisation.toLowerCase().includes(text),
  )
}
