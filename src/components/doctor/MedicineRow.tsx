import { Trash2 } from "lucide-react"
import DoctorFormField from "./DoctorFormField"
import { doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import type { MedicineRowProps } from "../../types/interface/doctorInterface/DoctorPrescriptions.interface"

const inputClass = `${doctorFieldClass} w-full`

// CHANGED: fields match the backend (name, dose, timing, days) and use the form's register
const MedicineRow = ({ index, canRemove, register, onRemove }: MedicineRowProps) => {
  return (
    <div className="grid gap-3 rounded-xl border border-doctor-border p-3 md:grid-cols-[1.6fr_1fr_1.6fr_0.7fr_auto] md:items-end">
      <DoctorFormField label={`Medicine ${index + 1}`} required>
        <input {...register(`medicines.${index}.name`, { required: true })} placeholder="e.g. Paracetamol" className={inputClass} />
      </DoctorFormField>
      <DoctorFormField label="Dose" required>
        <input {...register(`medicines.${index}.dose`, { required: true })} placeholder="650 mg" className={inputClass} />
      </DoctorFormField>
      <DoctorFormField label="Timing" required>
        <input {...register(`medicines.${index}.timing`, { required: true })} placeholder="After food, twice a day" className={inputClass} />
      </DoctorFormField>
      <DoctorFormField label="Days" required>
        <input
          type="number"
          min={1}
          max={365}
          {...register(`medicines.${index}.days`, { required: true, valueAsNumber: true, min: 1 })}
          className={inputClass}
        />
      </DoctorFormField>
      <button
        type="button"
        onClick={() => onRemove(index)}
        disabled={!canRemove}
        aria-label={`Remove medicine ${index + 1}`}
        className="flex h-10 items-center justify-center rounded-md border border-red-200 px-3 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}

export default MedicineRow