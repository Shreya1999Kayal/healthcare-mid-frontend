import { useEffect } from "react"
import { toast } from "sonner"

import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import {
  getCampCollectionsThunk,
  handOverCampCollectionThunk,
  recountCampCollectionThunk,
  setCampCollectionFilter,
} from "../../../store/slice/campCollection.slice"
import { campCollectionFilterOptions } from "../../../constants/blood/campConstants/campCollection.constants"
import type { CampCollection } from "../../../types/type/blood/campType/CampCollection.type"
import BloodBankFilterTabs from "../../../components/bloodDonation/bloodBank/BloodBankFilterTabs"
import BloodBankEmptyState from "../../../components/bloodDonation/bloodBank/BloodBankEmptyState"
import CampCollectionCard from "../../../components/bloodDonation/bloodCamp/CampCollectionCard"

// CHANGED: new camp section - units saved per ended camp, handed over to the partner bank (no mock data)
const CampCollections = () => {
  const dispatch = useAppDispatch()
  const { collections, counts, filter, busyId, isLoading, isError } = useAppSelector((state) => state.campCollection)

  useEffect(() => {
    dispatch(getCampCollectionsThunk())
  }, [dispatch])

  const shown = filter === "all" ? collections : collections.filter((item) => item.status === filter)
  const tabs = campCollectionFilterOptions.map((option) => ({ ...option, count: counts[option.value] }))

  // success -> toast + reload list (counts stay right)
  const showResult = (ok: boolean, message: string | undefined, fallback: string) => {
    if (ok) {
      toast.success(message)
      dispatch(getCampCollectionsThunk())
      return
    }
    toast.error(message ?? fallback)
  }

  const recount = async (collection: CampCollection) => {
    const response = await dispatch(recountCampCollectionThunk(collection.id))
    showResult(recountCampCollectionThunk.fulfilled.match(response), response.payload?.message, "Could not recount units.")
  }

  const handOver = async (collection: CampCollection) => {
    const response = await dispatch(handOverCampCollectionThunk(collection.id))
    showResult(handOverCampCollectionThunk.fulfilled.match(response), response.payload?.message, "Could not hand over.")
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Collections</h1>
        <p className="text-sm text-blood-muted">
          Units each camp collected, by blood group. Hand them over to your partner bank, and its inventory goes up once it accepts.
        </p>
      </div>

      <BloodBankFilterTabs options={tabs} value={filter} onChange={(value) => dispatch(setCampCollectionFilter(value))} />

      {isError && <p className="text-sm font-semibold text-red-600">{isError}</p>}

      {shown.length === 0 ? (
        <BloodBankEmptyState
          title="No collections here"
          message={isLoading ? "Loading collections..." : "A collection is saved automatically when a camp ends."}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shown.map((collection) => (
            <CampCollectionCard
              key={collection.id}
              collection={collection}
              isBusy={busyId === collection.id}
              onRecount={recount}
              onHandOver={handOver}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default CampCollections
