import { useEffect } from "react"

import { toast } from "sonner"
import ConsultationForm from "../../components/doctor/ConsultationForm"
import ConsultationPatientList from "../../components/doctor/ConsultationPatientList"
import DoctorEmptyState from "../../components/doctor/DoctorEmptyState"
import PastConsultations from "../../components/doctor/PastConsultations"
import PatientSummary from "../../components/doctor/PatientSummary"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { filterConsultationsByChamber, splitList } from "../../services/helper/doctorHelper/doctorConsultations.helper"
import {
  clearConsultationDetail,
  completeConsultationThunk,
  getConsultationDetailThunk,
  getPastConsultationsThunk,
  getTodayConsultationsThunk,
  startConsultationThunk,
} from "../../store/slice/doctorConsultation.slice"
import type { DoctorOutletContext } from "../../types/interface/doctorInterface/DoctorDashboard.interface"
import type { ConsultationFormValues } from "../../types/type/doctorType/DoctorConsultations.type"
import { useNavigate, useOutletContext, useParams, useSearchParams } from "react-router-dom" // CHANGED: + useNavigate, useParams
import { doctorPath } from "../../services/helper/doctorHelper/doctorDashboard.helper" // CHANGED

// CHANGED: real bookings from the API, no mock data and no useState
const DoctorConsultations = () => {
  const { chamberId } = useOutletContext<DoctorOutletContext>()
  // ?appointment=<id> opens that patient
  const [searchParams, setSearchParams] = useSearchParams()

  const navigate = useNavigate() // CHANGED
  const { id = "" } = useParams() // CHANGED: doctor user id in the URL

  const dispatch = useAppDispatch()
  const { today, past, detail, isLoading, detailLoading, isSaving, error } = useAppSelector(
    (state) => state.doctorConsultation,
  )

  const todayPatients = filterConsultationsByChamber(today, chamberId)
  const pastList = filterConsultationsByChamber(past, chamberId)
  const selected = todayPatients.find((item) => item.id === searchParams.get("appointment")) ?? todayPatients[0]
  const selectedId = selected?.id

  // CHANGED: load today's list + past table once
  useEffect(() => {
    dispatch(getTodayConsultationsThunk())
    dispatch(getPastConsultationsThunk())
  }, [dispatch])

  // CHANGED: load patient profile + past visits when another patient is picked
  useEffect(() => {
    if (selectedId) {
      dispatch(getConsultationDetailThunk(selectedId))
    } else {
      dispatch(clearConsultationDetail())
    }
  }, [dispatch, selectedId])

  const selectAppointment = (appointmentId: string) => {
    setSearchParams({ appointment: appointmentId }, { replace: true })
  }

  // CHANGED: patient goes inside (same as Queue "Call next" for this one patient)
  const handleStart = async () => {
    if (!selectedId) return
    const response = await dispatch(startConsultationThunk(selectedId))
    if (startConsultationThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(getTodayConsultationsThunk())
      dispatch(getConsultationDetailThunk(selectedId))
    } else {
      toast.error(response.payload?.message ?? "Could not start the consultation.")
    }
  }

  // CHANGED: save notes on the API, then move on to the next patient
  const handleComplete = async (values: ConsultationFormValues) => {
    if (!selectedId) return
    const data = { ...values, testsAdvised: splitList(values.testsAdvised) }
    const response = await dispatch(completeConsultationThunk({ id: selectedId, data }))
    if (completeConsultationThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(getTodayConsultationsThunk())
      dispatch(getPastConsultationsThunk())
      // CHANGED: visit is completed now -> write its prescription
      navigate(`${doctorPath("prescriptions", id)}?appointment=${selectedId}`)
    } else {
      toast.error(response.payload?.message ?? "Could not complete the consultation.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Consultations</h1>
        <p className="text-sm text-doctor-muted">Pick a patient, write your notes, then complete the visit.</p>
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      {isLoading ? (
        <p className="text-sm text-doctor-muted">Loading today's patients...</p>
      ) : (
        <div className="grid gap-6 xl:grid-cols-3">
          <ConsultationPatientList appointments={todayPatients} selectedId={selectedId} onSelect={selectAppointment} />

          <div className="flex flex-col gap-6 xl:col-span-2">
            {!selected ? (
              <DoctorEmptyState title="No consultation open" message="Today's confirmed patients will show up here." />
            ) : detailLoading || !detail ? (
              <p className="text-sm text-doctor-muted">Loading patient...</p>
            ) : (
              <>
                <PatientSummary detail={detail} />
                {/* key resets the form when another patient is picked */}
                <ConsultationForm
                  key={selected.id}
                  appointment={selected}
                  isSaving={isSaving}
                  onStart={handleStart}
                  onComplete={handleComplete}
                />
              </>
            )}
          </div>
        </div>
      )}

      <PastConsultations consultations={pastList} />
    </div>
  )
}

export default DoctorConsultations