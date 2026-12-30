import { BedDouble, Building2, Check, IndianRupee, Sparkles, Wind, X } from "lucide-react" // CHANGED: Check, X
import { wardFacilities } from "../../constants/hospitalConstants/hospitalBed.constants" // CHANGED
import { patientCardClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientBedCategoryLabel } from "../../constants/patientConstants/patientHospital.constants"
import type { PatientHospitalSectionProps } from "../../types/interface/patientInterface/PatientHospital.interface"

// CHANGED: new file, Beds and ICU tab: every ward + hospital facilities
const PatientHospitalBeds = ({ hospital }: PatientHospitalSectionProps) => {
  return (
    <div className="flex flex-col gap-6">
      {hospital.wards.length === 0 ? (
        <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No bed details yet.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {hospital.wards.map((ward) => (
            <div key={ward.id} className={`${patientCardClass} flex flex-col gap-3`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-patient-navy">{ward.name}</h3>
                  <p className="text-sm text-patient-primary">{patientBedCategoryLabel[ward.category] ?? ward.category}</p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    ward.free > 0 ? "bg-patient-bg text-patient-primary-dark" : "bg-red-50 text-red-600"
                  }`}
                >
                  {ward.free > 0 ? "Available" : "Full"}
                </span>
              </div>

              <p className="text-sm text-patient-muted">
                <span className="text-2xl font-bold text-patient-navy">{ward.free}</span> free of {ward.total}
              </p>
              {/* green part = free beds */}
              <div className="h-2 overflow-hidden rounded-full bg-patient-bg-soft">
                <div className="h-full bg-patient-primary" style={{ width: `${(ward.free / ward.total) * 100}%` }} />
              </div>

              <ul className="flex flex-col gap-2 text-sm text-patient-navy">
                <li className="flex items-center gap-2">
                  <Building2 size={16} className="shrink-0 text-patient-primary" /> {ward.floor}
                </li>
                <li className="flex items-center gap-2">
                  <BedDouble size={16} className="shrink-0 text-patient-primary" /> {ward.occupied} occupied
                </li>
                <li className="flex items-center gap-2">
                  <IndianRupee size={16} className="shrink-0 text-patient-primary" /> {ward.pricePerDay} per day
                </li>
                <li className="flex items-center gap-2">
                  <Wind size={16} className="shrink-0 text-patient-primary" />
                  {ward.ventilators > 0 ? `${ward.ventilators} ventilator(s)` : "No ventilator"}
                </li>
              </ul>

              {/* CHANGED: what this ward has and does not have */}
              <div className="flex flex-col gap-2 border-t border-patient-border pt-3 text-sm">
                <p className="font-semibold text-patient-navy">Ward facilities</p>
                {ward.facilities.length === 0 ? (
                  <p className="text-patient-muted">Not added by the hospital yet.</p>
                ) : (
                  <ul className="grid grid-cols-2 gap-2">
                    {wardFacilities.map((facility) =>
                      ward.facilities.includes(facility) ? (
                        <li key={facility} className="flex items-center gap-2 text-patient-navy">
                          <Check size={16} className="shrink-0 text-patient-primary" /> {facility}
                        </li>
                      ) : (
                        <li key={facility} className="flex items-center gap-2 text-gray-400 line-through">
                          <X size={16} className="shrink-0 text-red-500" /> {facility}
                        </li>
                      ),
                    )}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* hospital facilities */}
      <section className={`${patientCardClass} flex flex-col gap-3`}>
        <h3 className="flex items-center gap-2 font-bold text-patient-navy">
          <Sparkles size={16} className="text-patient-primary" /> Hospital facilities
        </h3>
        {hospital.facilities.length === 0 ? (
          <p className="text-sm text-patient-muted">This hospital has not added facilities yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {hospital.facilities.map((item) => (
              <span key={item} className="rounded-full bg-patient-bg px-3 py-1 text-xs font-semibold text-patient-primary-dark">
                {item}
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default PatientHospitalBeds
