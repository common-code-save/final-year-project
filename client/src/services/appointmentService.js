import { api } from './api'

const appointmentService = {
  // Get all appointments
  getAllAppointments: async (params = {}) => {
    const response = await api.get('/appointments', { params })
    return response.data
  },

  // Get appointment by ID
  getAppointmentById: async (id) => {
    const response = await api.get(`/appointments/${id}`)
    return response.data
  },

  // Create new appointment
  createAppointment: async (appointmentData) => {
    const response = await api.post('/appointments', appointmentData)
    return response.data
  },

  // Update appointment
  updateAppointment: async (id, appointmentData) => {
    const response = await api.put(`/appointments/${id}`, appointmentData)
    return response.data
  },

  // Delete appointment
  deleteAppointment: async (id) => {
    const response = await api.delete(`/appointments/${id}`)
    return response.data
  },

  // Get appointments by patient
  getAppointmentsByPatient: async (patientId, params = {}) => {
    const response = await api.get(`/appointments/patient/${patientId}`, { params })
    return response.data
  },

  // Get today's appointments
  getTodayAppointments: async (doctorId) => {
    const response = await api.get('/appointments/today', { params: { doctor_id: doctorId } })
    return response.data
  },

  // Get appointment statistics
  getAppointmentStats: async (params = {}) => {
    const response = await api.get('/appointments/stats', { params })
    return response.data
  }
}

export default appointmentService
