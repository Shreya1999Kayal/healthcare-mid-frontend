// CHANGED: isEligibleDonor and getBloodBanks (mock) removed - the backend does this now

// "2026-12-06" -> local Date (adding the time avoids a one-day shift by time zone)
export const getCampDate = (iso: string) => new Date(`${iso}T00:00:00`)

export const formatCampDate = (iso: string) =>
  getCampDate(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })

export const getAverageRating = (ratings: number[]) =>
  ratings.length === 0 ? 0 : ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
