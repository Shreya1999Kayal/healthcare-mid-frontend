import { useEffect } from "react"
import { Inbox } from "lucide-react"
import { donorCardClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import DonorReviewCard from "../../../components/bloodDonation/bloodDonor/DonorReviewCard"
import { getDonorReviewsThunk } from "../../../store/slice/donorReview.slice"
import { setCampReviewTab } from "../../../store/slice/campReview.slice" // CHANGED
import { campReviewTabs } from "../../../constants/blood/campConstants/campReview.constants" // CHANGED
import BloodBankFilterTabs from "../../../components/bloodDonation/bloodBank/BloodBankFilterTabs" // CHANGED
import CampReviewSection from "../../../components/bloodDonation/bloodCamp/CampReviewSection" // CHANGED

const DonorReviews = () => {
  const dispatch = useAppDispatch()
  const { reviews, isLoading, error } = useAppSelector((state) => state.donorReviews)
  const { tab } = useAppSelector((state) => state.campReview) // CHANGED

  useEffect(() => { void dispatch(getDonorReviewsThunk()) }, [dispatch])

  return (
    <section className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Reviews</h1>
        <p className="text-sm text-blood-muted">Reviews from patients about you, and your own reviews of camps.</p>
      </header>

      {/* CHANGED: About me | Review camps */}
      <BloodBankFilterTabs options={campReviewTabs} value={tab} onChange={(value) => dispatch(setCampReviewTab(value))} />

      {tab === "camps" ? <CampReviewSection role="donor" /> : (
      <>
      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
          <button type="button" onClick={() => void dispatch(getDonorReviewsThunk())} className="ml-2 font-semibold underline">Try again</button>
        </div>
      )}
      {isLoading ? <p className="text-sm text-blood-muted">Loading reviews…</p> : reviews.length === 0 ? (
        <div className={`${donorCardClass} flex flex-col items-center py-12 text-center`}>
          <Inbox size={26} className="text-blood-primary" />
          <p className="mt-3 font-semibold text-blood-navy">No approved reviews yet</p>
          <p className="text-sm text-blood-muted">Patient reviews appear here after admin approval.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => <DonorReviewCard key={review.id} review={review} />)}
        </div>
      )}
      </>
      )}
    </section>
  )
}

export default DonorReviews
