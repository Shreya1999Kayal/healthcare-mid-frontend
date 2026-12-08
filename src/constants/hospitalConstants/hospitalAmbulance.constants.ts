import type {
  AmbulanceField,
  AmbulanceFilter,
  AmbulanceFormValues,
  AmbulanceType,
} from "../../types/type/hospitalType/HospitalAmbulance.type"

export const ambulanceTypeLabels: Record<AmbulanceType, string> = {
  bls: "Basic life support",
  als: "Advanced life support",
  "patient-transport": "Patient transport",
  neonatal: "Neonatal",
}

export const ambulanceTypeOptions = (Object.keys(ambulanceTypeLabels) as AmbulanceType[]).map((value) => ({
  value,
  label: ambulanceTypeLabels[value],
}))

export const ambulanceFilters: { value: AmbulanceFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "available", label: "Available" },
  { value: "on-duty", label: "On duty" },
  { value: "maintenance", label: "Maintenance" },
]

export const ambulanceEquipmentOptions = [
  "Oxygen cylinder", "Stretcher", "First aid kit", "Defibrillator", "Ventilator", "Cardiac monitor", "Incubator",
]

export const ambulanceFields: AmbulanceField[] = [
  { name: "vehicleNo", label: "Vehicle number", placeholder: "e.g. WB 02 AB 1234" },
  { name: "type", label: "Ambulance type", options: ambulanceTypeOptions },
  { name: "driver", label: "Driver name" },
  { name: "driverPhone", label: "Driver phone", type: "tel", placeholder: "9830000000" }, // CHANGED: 10 digits
  { name: "lastServiced", label: "Last serviced on", type: "date" },
]

export const emptyAmbulanceForm: AmbulanceFormValues = {
  vehicleNo: "", type: "", driver: "", driverPhone: "", lastServiced: "", equipment: [],
}

// CHANGED: mock hospitalAmbulanceList removed, ambulances now come from the API
