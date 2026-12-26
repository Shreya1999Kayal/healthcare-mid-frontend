import axios from "axios"
import Cookies from "js-cookie"
import { toast } from "sonner"
import { forceLogout } from "../services/helper/global.helper"
import { endpoints } from "../services/helper/endpoints"

const api = axios.create({ baseURL: import.meta.env.VITE_SERVER_URL })

// CHANGED: one refresh at a time; other 401 requests wait for this same promise
let refreshPromise: Promise<string> | null = null

const getNewAccessToken = async (): Promise<string> => {
  const refreshToken = Cookies.get("refreshToken")
  if (!refreshToken) throw new Error("No refresh token")

  // plain axios, so this call does not loop through this interceptor
  const response = await axios.post(`${import.meta.env.VITE_SERVER_URL}${endpoints.auth.refreshToken}`, {
    refreshToken,
  })

  // token may sit on the body or inside body.data
  const body = response?.data
  const accessToken = body?.data?.accessToken ?? body?.accessToken
  const newRefreshToken = body?.data?.refreshToken ?? body?.refreshToken
  if (!accessToken) throw new Error("No access token in refresh response")

  Cookies.set("accessToken", accessToken)
  if (newRefreshToken) Cookies.set("refreshToken", newRefreshToken)
  return accessToken
}

api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("accessToken")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config
    const status = error?.response?.status

    if (status === 401 && originalRequest && !originalRequest._retry) {
      // register / login / otp failing must NOT force logout
      const url: string = originalRequest.url ?? ""
      const isAuthRequest =
        url.startsWith("/auth/") && !url.startsWith(endpoints.auth.logout) // CHANGED: removed the "/admin/auth/" check
      if (isAuthRequest) {
        return Promise.reject(error)
      }

      originalRequest._retry = true

      if (!Cookies.get("refreshToken")) {
        forceLogout()
        return Promise.reject(error)
      }

      try {
        // CHANGED: first 401 starts the refresh, the rest reuse it
        if (!refreshPromise) {
          refreshPromise = getNewAccessToken().finally(() => {
            refreshPromise = null
          })
        }
        const accessToken = await refreshPromise

        // retry the request that failed, with the new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        if (axios.isAxiosError(refreshError)) {
          toast.error(refreshError.response?.data?.message ?? "Session expired, please login again")
        }
        forceLogout()
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  },
)

export default api