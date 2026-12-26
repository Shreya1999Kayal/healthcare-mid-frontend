import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

export const getDonorDonationRecordsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.donor.donationRecords)
    return response.data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data) {
      return { ...error.response.data, statusCode: error.response.status }
    }
    return {
      success: false,
      message: "Could not load donation records. Check your connection and try again.",
    }
  }
}
