import { useEffect, type FormEvent } from "react"
import { Star } from "lucide-react"
import { toast } from "sonner"

import StarRating from "../../doctor/StarRating"
import BloodBankEmptyState from "../bloodBank/BloodBankEmptyState"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import {
  closeCampReview,
  createCampReviewThunk,
  getMyCampReviewsThunk,
  getReviewableCampsThunk,
  openCampReview,
  setCampReviewComment,
  setCampReviewError,
  setCampReviewRating,
} from "../../../store/slice/campReview.slice"
import {
  bloodBankCardClass,
  bloodBankFieldClass,
  outlineButtonClass,
  primaryButtonClass,
} from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { CAMP_REVIEW_MAX, CAMP_REVIEW_MIN, campReviewStatusStyles } from "../../../constants/blood/campConstants/campReview.constants"
import type { CampReviewSectionProps } from "../../../types/interface/blood/campInterface/CampReview.interface"

// CHANGED: new file - "Review camps" tab, same for donor and blood bank
const CampReviewSection = ({ role }: CampReviewSectionProps) => {
  const dispatch = useAppDispatch()
  const { reviewable, myReviews, target, rating, comment, formError, isLoading, isSaving, isError } = useAppSelector(
    (state) => state.campReview,
  )

  useEffect(() => {
    dispatch(getReviewableCampsThunk(role))
    dispatch(getMyCampReviewsThunk(role))
  }, [dispatch, role])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!target) return
    if (rating === 0) {
      dispatch(setCampReviewError("Choose a rating"))
      return
    }
    if (comment.trim().length < CAMP_REVIEW_MIN) {
      dispatch(setCampReviewError(`Review must be at least ${CAMP_REVIEW_MIN} characters`))
      return
    }

    // proof of the visit: donor -> registration, bank -> handover
    const proof =
      role === "donor" ? { campRegistrationId: target.campRegistrationId } : { campCollectionId: target.campCollectionId }
    const response = await dispatch(createCampReviewThunk({ role, data: { ...proof, rating, comment: comment.trim() } }))

    if (createCampReviewThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(getReviewableCampsThunk(role))
      dispatch(getMyCampReviewsThunk(role))
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {isError && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{isError}</p>}

      {target && (
        <form onSubmit={submit} className={`${bloodBankCardClass} flex flex-col gap-4`}>
          <div>
            <h2 className="text-lg font-bold text-blood-navy">Review {target.campTitle}</h2>
            <p className="text-sm text-blood-muted">By {target.campName} · {target.date}</p>
          </div>

          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" aria-label={`${star} star`} onClick={() => dispatch(setCampReviewRating(star))}>
                <Star size={28} className={star <= rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"} />
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            maxLength={CAMP_REVIEW_MAX}
            value={comment}
            onChange={(e) => dispatch(setCampReviewComment(e.target.value))}
            placeholder="How was this camp?"
            aria-label="Your review"
            className={bloodBankFieldClass}
          />
          {formError && <p className="text-sm font-semibold text-red-600">{formError}</p>}

          <div className="flex gap-3">
            <button type="submit" disabled={isSaving} className={primaryButtonClass}>
              {isSaving ? "Submitting..." : "Submit for approval"}
            </button>
            <button type="button" onClick={() => dispatch(closeCampReview())} className={outlineButtonClass}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <h2 className="text-lg font-bold text-blood-navy">Camps to review</h2>
      {reviewable.length === 0 ? (
        <BloodBankEmptyState
          title="Nothing to review"
          message={
            isLoading
              ? "Loading camps..."
              : role === "donor"
                ? "Camps show here after you donate at them."
                : "Camps show here after you accept their handover."
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviewable.map((item) => (
            <article key={item.campRegistrationId ?? item.campCollectionId} className={`${bloodBankCardClass} flex flex-col gap-2`}>
              <h3 className="font-bold text-blood-navy">{item.campTitle}</h3>
              <p className="text-sm text-blood-muted">By {item.campName}</p>
              <p className="text-sm text-blood-muted">{item.date} · {item.venue}, {item.city}</p>
              <button type="button" onClick={() => dispatch(openCampReview(item))} className={`${primaryButtonClass} self-start`}>
                Write review
              </button>
            </article>
          ))}
        </div>
      )}

      <h2 className="text-lg font-bold text-blood-navy">My camp reviews</h2>
      {myReviews.length === 0 ? (
        <p className="text-sm text-blood-muted">You have not reviewed a camp yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {myReviews.map((review) => (
            <article key={review._id} className={`${bloodBankCardClass} flex flex-col gap-2`}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold text-blood-navy">{review.campTitle}</h3>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${campReviewStatusStyles[review.status]}`}>
                  {review.status}
                </span>
              </div>
              <p className="text-xs text-blood-muted">By {review.campName} · {review.campDate}</p>
              <StarRating rating={review.rating} />
              <p className="text-sm text-blood-navy">{review.comment}</p>
              {review.status === "rejected" && review.adminNote && (
                <p className="text-sm text-red-700">Admin's reason: {review.adminNote}</p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default CampReviewSection
