import { api } from './api'

const labService = {
  // Get all lab tests
  getAllLabTests: async (params = {}) => {
    const response = await api.get('/lab', { params })
    return response.data
  },

  // Get lab test by ID
  getLabTestById: async (id) => {
    const response = await api.get(`/lab/${id}`)
    return response.data
  },

  // Create new lab test
  createLabTest: async (labTestData) => {
    const response = await api.post('/lab', labTestData)
    return response.data
  },

  // Update lab test
  updateLabTest: async (id, labTestData) => {
    const response = await api.put(`/lab/${id}`, labTestData)
    return response.data
  },

  // Update lab test results
  updateLabTestResults: async (id, resultsData) => {
    const response = await api.put(`/lab/${id}/results`, resultsData)
    return response.data
  },

  // Delete lab test
  deleteLabTest: async (id) => {
    const response = await api.delete(`/lab/${id}`)
    return response.data
  },

  // Get lab tests by patient
  getLabTestsByPatient: async (patientId, params = {}) => {
    const response = await api.get(`/lab/patient/${patientId}`, { params })
    return response.data
  },

  // Get pending lab tests
  getPendingLabTests: async () => {
    const response = await api.get('/lab/pending')
    return response.data
  },

  // Get lab test statistics
  getLabTestStats: async (params = {}) => {
    const response = await api.get('/lab/stats', { params })
    return response.data
  },

  // Get test types
  getTestTypes: async () => {
    const response = await api.get('/lab/test-types')
    return response.data
  }
}

export default labService
