import { api } from './api'

const patientService = {
  // Get patient by user ID
  getPatientByUserId: async (userId) => {
    const response = await api.get(`/patients/user/${userId}`)
    return response.data
  },

  // Get patient by ID
  getPatientById: async (id) => {
    const response = await api.get(`/patients/${id}`)
    return response.data
  },

  // Get all patients
  getAllPatients: async (params = {}) => {
    const response = await api.get('/patients', { params })
    return response.data
  },

  // Get patient appointments
  getPatientAppointments: async (patientId, params = {}) => {
    const response = await api.get(`/patients/${patientId}/appointments`, { params })
    return response.data
  },

  // Get full patient data (unified endpoint)
  getPatientFullData: async (patientId) => {
    const response = await api.get(`/patients/${patientId}/full-data`)
    return response.data
  }
}

export default patientService
