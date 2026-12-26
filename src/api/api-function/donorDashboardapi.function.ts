import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
export const getDonorDashboardFns = async (): Promise<ApiResponse> => {
  try { return (await api.get(endpoints.donor.dashboard)).data }
  catch (error) { if (axios.isAxiosError(error) && error.response?.data) return { ...error.response.data, statusCode: error.response.status }; return { success: false, message: "Could not load donor dashboard." } }
}
