import { api } from './api'

const prescriptionService = {
  getPrescriptionsByPatient: async (patientId, params = {}) => {
    const response = await api.get(`/prescriptions/patient/${patientId}`, { params })
    return response.data
  },

  getActivePrescriptions: async (patientId) => {
    const response = await api.get('/prescriptions/active', { params: { patient_id: patientId } })
    return response.data
  }
}

export default prescriptionService
