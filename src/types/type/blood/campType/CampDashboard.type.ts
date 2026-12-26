import type { CampCollectionStatus, CampCollectionUnits } from "./CampCollection.type"

// CHANGED: new file - camp Dashboard (same names as campDashboardController)
export type CampDashboardStats = {
  upcomingCamps: number
  todayCamps: number
  totalDonors: number
  donated: number
  deferred: number
  totalUnits: number
  pendingHandovers: number
  avgRating: number
  totalReviews: number
}

export type CampDashboardCamp = {
  id: string
  title: string
  date: string // "yyyy-mm-dd"
  startTime: string
  endTime: string
  venue: string
  city: string
  targetUnits: number
}

export type CampDashboardDonorStatus = {
  registered: number
  donated: number
  deferred: number
}

export type CampDashboardHandover = {
  id: string
  campTitle: string
  campDate: string
  bankName: string
  totalUnits: number
  status: CampCollectionStatus
}

export type CampDashboardData = {
  stats: CampDashboardStats
  todayCamps: CampDashboardCamp[]
  upcomingCamps: CampDashboardCamp[]
  donorStatus: CampDashboardDonorStatus
  unitsByGroup: CampCollectionUnits
  monthLabels: string[]
  monthlyUnits: number[]
  monthlyCamps: number[]
  recentHandovers: CampDashboardHandover[]
}
