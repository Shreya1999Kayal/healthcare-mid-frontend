import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

const fallback = (error: unknown): ApiResponse => axios.isAxiosError(error) && error.response?.data
  ? { ...error.response.data, statusCode: error.response.status }
  : { success: false, message: "Could not load donor notifications. Check your connection and try again." }

const call = async (request: () => Promise<{ data: ApiResponse }>): Promise<ApiResponse> => {
  try { return (await request()).data } catch (error) { return fallback(error) }
}
export const getDonorNotificationsFns = () => call(() => api.get(endpoints.donor.notifications))
export const getDonorUnreadCountFns = () => call(() => api.get(`${endpoints.donor.notifications}/unread-count`))
export const markDonorNotificationReadFns = (id: string) => call(() => api.patch(`${endpoints.donor.notifications}/${id}/read`))
export const markAllDonorNotificationsReadFns = () => call(() => api.patch(`${endpoints.donor.notifications}/read-all`))
