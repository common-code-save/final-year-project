import { api } from './api'

const pharmacyService = {
  // Get all dispensing records
  getAllDispensingRecords: async (params = {}) => {
    const response = await api.get('/pharmacy', { params })
    return response.data
  },

  // Get dispensing record by ID
  getDispensingRecordById: async (id) => {
    const response = await api.get(`/pharmacy/${id}`)
    return response.data
  },

  // Create new dispensing record
  createDispensingRecord: async (dispensingData) => {
    const response = await api.post('/pharmacy', dispensingData)
    return response.data
  },

  // Update dispensing record
  updateDispensingRecord: async (id, dispensingData) => {
    const response = await api.put(`/pharmacy/${id}`, dispensingData)
    return response.data
  },

  // Dispense medication
  dispenseMedication: async (id, dispensingData) => {
    const response = await api.put(`/pharmacy/${id}/dispense`, dispensingData)
    return response.data
  },

  // Delete dispensing record
  deleteDispensingRecord: async (id) => {
    const response = await api.delete(`/pharmacy/${id}`)
    return response.data
  },

  // Get dispensing records by patient
  getDispensingRecordsByPatient: async (patientId, params = {}) => {
    const response = await api.get(`/pharmacy/patient/${patientId}`, { params })
    return response.data
  },

  // Get pending prescriptions
  getPendingPrescriptions: async () => {
    const response = await api.get('/pharmacy/pending')
    return response.data
  },

  // Get dispensing statistics
  getDispensingStats: async (params = {}) => {
    const response = await api.get('/pharmacy/stats', { params })
    return response.data
  },

  // Get medication inventory
  getMedicationInventory: async () => {
    const response = await api.get('/pharmacy/inventory')
    return response.data
  }
}

export default pharmacyService
