import { toast } from "sonner"
import { Award, BedDouble, Building2, Clock, Copy, Globe, LayoutGrid, Mail, Phone, ShieldCheck, Siren, Sparkles, Stethoscope } from "lucide-react"
import PatientSummaryCard from "./PatientSummaryCard"
import { patientCardClass } from "../../constants/patientConstants/patientDashboard.constants"
import type { PatientHospitalSectionProps } from "../../types/interface/patientInterface/PatientHospital.interface"

// CHANGED: new file, Overview tab of the hospital details page
const PatientHospitalOverview = ({ hospital }: PatientHospitalSectionProps) => {
  // number cards
  const stats = [
    { label: "Free beds", value: hospital.freeBeds, hint: `of ${hospital.totalBeds} beds`, icon: BedDouble },
    { label: "Doctors", value: hospital.doctors.length, hint: "on Seva", icon: Stethoscope },
    { label: "Departments", value: hospital.departmentList.length, hint: "open", icon: LayoutGrid },
    { label: "Branches", value: hospital.branchCount, hint: "active", icon: Building2 },
  ]

  // empty lists are not shown
  const lists = [
    { title: "Departments", items: hospital.departments, icon: LayoutGrid },
    { title: "Specialities", items: hospital.specialities, icon: Stethoscope },
    { title: "Facilities", items: hospital.facilities, icon: Sparkles },
    { title: "Insurance accepted", items: hospital.insurance, icon: ShieldCheck },
    { title: "Accreditations", items: hospital.accreditations, icon: Award },
  ].filter((list) => list.items.length > 0)

  // "www.abc.com" needs https:// to open as a link
  const websiteLink = hospital.website.startsWith("http") ? hospital.website : `https://${hospital.website}`

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(hospital.emergencyPhone)
      toast.success("Number copied")
    } catch {
      toast.error("Could not copy. Please note the number down.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <PatientSummaryCard key={item.label} label={item.label} value={item.value} hint={item.hint} icon={item.icon} />
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Left: about + lists */}
        <section className={`${patientCardClass} flex flex-col gap-6 lg:col-span-2`}>
          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-bold text-patient-navy">About</h2>
            <p className="text-sm leading-relaxed text-patient-navy">
              {hospital.about || "This hospital has not added a description yet."}
            </p>
          </div>

          {lists.map(({ title, items, icon: Icon }) => (
            <div key={title} className="flex flex-col gap-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-patient-navy">
                <Icon size={16} className="text-patient-primary" /> {title}
              </h3>
              <div className="flex flex-wrap gap-2">
                {items.map((item) => (
                  <span key={item} className="rounded-full bg-patient-bg px-3 py-1 text-xs font-semibold text-patient-primary-dark">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* Right: emergency number + contact */}
        <div className="flex flex-col gap-6">
          <section className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
            <Siren size={24} className="shrink-0 text-red-600" />
            <div className="flex-1">
              <p className="text-xs font-semibold text-red-600">Emergency number</p>
              <p className="text-xl font-bold text-patient-navy">{hospital.emergencyPhone}</p>
            </div>
            <button
              type="button"
              onClick={copyNumber}
              title="Copy number"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-600 hover:bg-red-100"
            >
              <Copy size={16} />
            </button>
          </section>

          <section className={`${patientCardClass} flex flex-col gap-3 text-sm text-patient-navy`}>
            <h2 className="text-lg font-bold">Contact</h2>
            <span className="flex items-center gap-3">
              <Phone size={16} className="shrink-0 text-patient-primary" /> {hospital.phone}
            </span>
            <span className="flex items-center gap-3 break-all">
              <Mail size={16} className="shrink-0 text-patient-primary" /> {hospital.email}
            </span>
            {hospital.openingHours && (
              <span className="flex items-center gap-3">
                <Clock size={16} className="shrink-0 text-patient-primary" /> {hospital.openingHours}
              </span>
            )}
            {hospital.website && (
              <a href={websiteLink} target="_blank" rel="noreferrer" className="flex items-center gap-3 break-all text-patient-primary-dark">
                <Globe size={16} className="shrink-0 text-patient-primary" /> {hospital.website}
              </a>
            )}
          </section>
        </div>
      </div>

      {/* Photos (first one is already the cover) */}
      {hospital.photos.length > 1 && (
        <section className={`${patientCardClass} flex flex-col gap-3`}>
          <h2 className="text-lg font-bold text-patient-navy">Photos</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {hospital.photos.slice(1).map((photo) => (
              <img
                key={photo.id}
                loading="lazy" // CHANGED
                src={photo.url}
                alt={hospital.name}
                className="h-32 w-full rounded-xl object-cover"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default PatientHospitalOverview
