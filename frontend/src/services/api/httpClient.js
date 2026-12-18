import axios from 'axios'
import { API_BASE_URL } from '../../utils/constants'

/**
 * Production Axios HTTP Client for future Spring Boot REST APIs.
 * Attaches Bearer JWT token from session storage when present and
 * dispatches a clean session-expired event on HTTP 401 responses.
 */
const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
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
    return config
  },
  (error) => Promise.reject(error)
)

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    if (status === 401) {
      window.dispatchEvent(new CustomEvent('relieflink:session-expired'))
    }
    const friendlyMessage =
      error?.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? `Unable to reach ReliefLink Spring Boot API at ${API_BASE_URL}. Backend endpoints may still be awaiting implementation.`
        : error.message)

    return Promise.reject({
      ...error,
      friendlyMessage,
      isBackendPending: error.code === 'ERR_NETWORK' || status === 404 || status === 501,
    })
  }
)

export default httpClient
