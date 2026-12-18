import axios from 'axios'
import { API_BASE_URL } from '../../utils/constants'

/**
 * Production Axios HTTP Client for ReliefLink Spring Boot REST APIs.
 * Attaches Bearer JWT token from session storage and dispatches a
 * session-expired event when an authenticated session receives HTTP 401.
 */
const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('relieflink_access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    }
    return config
  },
  (error) => Promise.reject(error)
)

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const url = error?.config?.url || ''
    const hasToken = Boolean(sessionStorage.getItem('relieflink_access_token'))
    const isAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/forgot-password') ||
      url.includes('/auth/reset-password')

    if (status === 401 && hasToken && !isAuthEndpoint) {
      window.dispatchEvent(new CustomEvent('relieflink:session-expired'))
    }

    const friendlyMessage =
      error?.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? `Unable to reach ReliefLink API at ${API_BASE_URL}. Please ensure the backend server is running.`
        : error.message)

    return Promise.reject({
      ...error,
      friendlyMessage,
      status,
    })
  }
)

export default httpClient
