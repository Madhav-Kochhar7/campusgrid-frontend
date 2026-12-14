import axios from 'axios'
import { getApiBaseUrl } from './env'

let _token = null

export const setToken = (t) => {
  _token = t
}

export const getToken = () => _token

export const clearToken = () => {
  _token = null
}

const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Network request failed'
    return Promise.reject(Object.assign(error, { friendlyMessage: message }))
  }
)

export default api
