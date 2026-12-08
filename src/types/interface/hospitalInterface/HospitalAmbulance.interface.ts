import type { AmbulanceFormValues, AmbulanceTripValues, AmbulanceVehicle } from "../../type/hospitalType/HospitalAmbulance.type" // CHANGED

export interface AmbulanceCardProps {
  ambulance: AmbulanceVehicle
  onDispatch: (ambulanceId: string, trip: AmbulanceTripValues) => void // CHANGED: no startedAt, backend sets it
  onCompleteTrip: (ambulanceId: string) => void
  onToggleMaintenance: (ambulanceId: string) => void
  onEdit: (ambulance: AmbulanceVehicle) => void
  onDelete: (ambulance: AmbulanceVehicle) => void
}

export interface AmbulanceFormProps {
  ambulance?: AmbulanceVehicle // empty when adding a new ambulance
  ambulances: AmbulanceVehicle[] // used to stop duplicate vehicle numbers
  onSave: (values: AmbulanceFormValues) => void
  onCancel: () => void
}
