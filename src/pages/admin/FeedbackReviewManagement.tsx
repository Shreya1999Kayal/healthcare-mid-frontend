import { useEffect } from "react" // CHANGED: useState removed
import { CircleCheck, CircleX, Clock, Star } from "lucide-react"
import AdminFilterBar from "../../components/admin/AdminFilterBar"
import AdminMessage from "../../components/admin/AdminMessage"
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminRejectModal from "../../components/admin/AdminRejectModal"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import AdminTable from "../../components/admin/AdminTable"
import {
  adminCellClass,
  adminDangerButtonClass,
  adminFeedbackTabs,
  adminReviewTargetLabels,
  adminReviewTargetOptions, // CHANGED
  adminRowClass,
  adminSuccessButtonClass,
} from "../../constants/adminConstants/adminManagement.constants"
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import {
  closeReject,
  getAdminFeedbackThunk,
  moderateAdminFeedbackThunk,
  openReject,
  setSearch,
  setTab,
  setTarget,
} from "../../store/slice/adminFeedback.slice" // CHANGED
import type { AdminFeedback } from "../../types/type/adminType/AdminManagement.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// CHANGED: whole page now uses the API + Redux (mock data and useState removed)
// Reviews are published only after the admin approves them; the admin cannot edit them
const FeedbackReviewManagement = () => {
  const dispatch = useAppDispatch()
  const { isLoading, isSaving, isError, reviews, stats, filters, rejectId, message } = useAppSelector(
    (state) => state.adminFeedback,
  )

  // CHANGED: one function so approve / reject can reload the list
  const loadReviews = () => {
    dispatch(getAdminFeedbackThunk({ status: filters.status, target: filters.target, search: filters.search }))
  }

  // load again when the tab, type or search changes
  useEffect(() => {
    loadReviews()
  }, [dispatch, filters.status, filters.target, filters.search])

  const rejectReview = reviews.find((review) => review.id === rejectId)
  const isPendingTab = filters.status === "pending"

  // CHANGED: after approve / reject, reload so the row leaves Pending and the counts change
  const approve = async (review: AdminFeedback) => {
    if (!(await confirmAction(`Publish the review by ${review.author} for ${review.targetName}?`, "Yes, approve", false))) return // CHANGED: themed dialog
    const result = await dispatch(moderateAdminFeedbackThunk({ id: review.id, status: "approved", adminNote: "" }))
    if (moderateAdminFeedbackThunk.fulfilled.match(result)) loadReviews()
  }

  const reject = async (reason: string) => {
    if (!rejectReview) return
    const result = await dispatch(moderateAdminFeedbackThunk({ id: rejectReview.id, status: "rejected", adminNote: reason }))
    if (moderateAdminFeedbackThunk.fulfilled.match(result)) loadReviews()
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Feedback and reviews"
        subtitle="New reviews wait here. Only approved reviews are published to doctors, hospitals, blood banks, camps and donors."
      />
      <AdminMessage message={message} />

      {/* CHANGED: counts from the API */}
      <div className="grid gap-4 sm:grid-cols-3">
        <AdminSummaryCard label="Pending" value={stats.pending} hint="Waiting for review" icon={Clock} />
        <AdminSummaryCard label="Published" value={stats.approved} hint="Visible to everyone" icon={CircleCheck} />
        <AdminSummaryCard label="Rejected" value={stats.rejected} hint="Never published" icon={CircleX} />
      </div>

      <div className="flex flex-wrap gap-2">
        {adminFeedbackTabs.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => dispatch(setTab(option.value))} // CHANGED
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              filters.status === option.value
                ? "bg-admin-primary text-white"
                : "border border-admin-border bg-admin-card text-admin-text hover:bg-admin-bg"
            }`}
          >
            {option.label} ({stats[option.value]})
          </button>
        ))}
      </div>

      {/* CHANGED: filters live in Redux */}
      <AdminFilterBar
        search={filters.search}
        onSearch={(value) => dispatch(setSearch(value))}
        placeholder="Search author, name or text"
        filters={[
          {
            label: "All types",
            value: filters.target,
            options: adminReviewTargetOptions,
            onChange: (value) => dispatch(setTarget(value)),
          },
        ]}
      />

      {/* CHANGED: error from the API */}
      {isError && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{isError}</p>}

      {/* CHANGED: loading */}
      {isLoading ? (
        <p className="py-10 text-center text-sm text-admin-muted">Loading reviews...</p>
      ) : (
        <AdminTable
          headers={["Review", "For", "Rating", "Posted", isPendingTab ? "Actions" : "Reviewed"]}
          isEmpty={reviews.length === 0}
        >
          {reviews.map((review) => (
            <tr key={review.id} className={adminRowClass}>
              <td className={`${adminCellClass} max-w-sm`}>
                <p className="text-admin-text">"{review.comment}"</p>
                <p className="mt-1 text-xs text-admin-muted">by {review.author}</p>
              </td>
              <td className={adminCellClass}>
                <p className="font-semibold text-admin-text">{review.targetName}</p>
                <p className="text-xs text-admin-muted">{adminReviewTargetLabels[review.target]}</p>
              </td>
              <td className={adminCellClass}>
                <span className="flex items-center gap-1 font-semibold text-admin-text">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {review.rating}
                </span>
              </td>
              <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(review.postedOn)}</td>
              <td className={adminCellClass}>
                {isPendingTab ? (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={isSaving} onClick={() => approve(review)} className={adminSuccessButtonClass}>
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => dispatch(openReject(review.id))} // CHANGED
                      className={adminDangerButtonClass}
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="text-admin-text">{formatAdminDate(review.reviewedOn)}</p>
                    {review.adminRemarks && <p className="mt-1 text-xs text-red-600">Reason: {review.adminRemarks}</p>}
                  </>
                )}
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {rejectReview && (
        <AdminRejectModal
          title={`Reject review by ${rejectReview.author}`}
          onReject={reject}
          onClose={() => dispatch(closeReject())} // CHANGED
        />
      )}
    </div>
  )
}

export default FeedbackReviewManagement
