import { api } from './api'

const doctorService = {
  // Get all doctors
  getAllDoctors: async (params = {}) => {
    const response = await api.get('/doctors', { params })
    return response.data
  },

  // Get doctor by ID
  getDoctorById: async (id) => {
    const response = await api.get(`/doctors/${id}`)
    return response.data
  },

  // Create new doctor
  createDoctor: async (doctorData) => {
    const response = await api.post('/doctors', doctorData)
    return response.data
  },

  // Update doctor
  updateDoctor: async (id, doctorData) => {
    const response = await api.put(`/doctors/${id}`, doctorData)
    return response.data
  },

  // Get doctor's patients
  getDoctorPatients: async (doctorId, params = {}) => {
    const response = await api.get(`/doctors/${doctorId}/patients`, { params })
    return response.data
  },

  // Get doctor's appointments
  getDoctorAppointments: async (doctorId, params = {}) => {
    const response = await api.get(`/doctors/${doctorId}/appointments`, { params })
    return response.data
  },

  // Get specializations
  getSpecializations: async () => {
    const response = await api.get('/doctors/specializations')
    return response.data
  }
}

export default doctorService
