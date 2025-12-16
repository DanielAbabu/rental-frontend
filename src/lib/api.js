// Centralized API client with error handling
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status
    const data = error.response?.data
    const message = data?.detail || data?.error || error.message || 'Unexpected error'

    // Normalize error object
    return Promise.reject({ status, message, data })
  }
)

export default api