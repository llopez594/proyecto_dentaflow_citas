import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token')
      window.location.href = '/admin/login'
    }
    return Promise.reject(err)
  }
)

// ─── Public Appointments ───────────────────────────────────────────────
export const createAppointment = (data) => api.post('/api/appointments', data)
export const getAppointmentStatus = (id) => api.get(`/api/appointments/${id}/status`)
export const checkInAppointment = (id) => api.patch(`/api/appointments/${id}/checkin`)

// ─── Admin Auth ────────────────────────────────────────────────────────
export const adminLogin = (credentials) => api.post('/api/auth/login', credentials)

// ─── Admin Appointments ────────────────────────────────────────────────
export const getAppointments = (params) => api.get('/api/appointments', { params })
export const updateAppointmentStatus = (id, status) =>
  api.patch(`/api/appointments/${id}/status`, { status })
export const deleteAppointment = (id) => api.delete(`/api/appointments/${id}`)
export const getMetrics = () => api.get('/api/appointments/metrics')

export default api
