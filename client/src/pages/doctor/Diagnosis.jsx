import React, { useState, useEffect } from 'react'
import { Stethoscope, Plus, Search, Edit, Trash2, CheckCircle, AlertCircle, FileText, User } from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'

const Diagnosis = () => {
  const { user } = useAuth()
  const [diagnoses, setDiagnoses] = useState([])
  const [patients, setPatients] = useState([])
  const [doctorId, setDoctorId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [diagRes, patientsRes, doctorRes] = await Promise.all([
        api.get('/diagnoses'),
        api.get('/patients'),
        api.get('/doctors/me').catch(() => null)
      ])

      if (diagRes?.data) {
        const diagList = Array.isArray(diagRes.data.diagnoses) ? diagRes.data.diagnoses
          : Array.isArray(diagRes.data) ? diagRes.data : []
        setDiagnoses(diagList)
      }

      if (patientsRes?.data) {
        const patientsList = Array.isArray(patientsRes.data.patients) ? patientsRes.data.patients
          : Array.isArray(patientsRes.data) ? patientsRes.data : []
        setPatients(patientsList)
      }

      if (doctorRes?.data?.doctor) {
        setDoctorId(doctorRes.data.doctor._id || doctorRes.data.doctor.id)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filteredDiagnoses = diagnoses.filter(diag => {
    const patientName = diag.patient_id?.user_id
      ? `${diag.patient_id.user_id.first_name} ${diag.patient_id.user_id.last_name}`
      : (`${diag.patient_id?.first_name || ''} ${diag.patient_id?.last_name || ''}`.trim())
    const diagName = diag.diagnosis_name || ''
    return patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      diagName.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const handleCreateDiagnosis = async (diagnosisData) => {
    try {
      await api.post('/diagnoses', diagnosisData)
      setSuccessMessage('Diagnosis recorded successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowForm(false)
      fetchData()
    } catch (err) {
      alert('Error creating diagnosis: ' + err.message)
    }
  }

  const handleUpdateDiagnosis = async (id, updates) => {
    try {
      await api.put(`/diagnoses/${id}`, updates)
      setSuccessMessage('Diagnosis updated successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      fetchData()
    } catch (err) {
      alert('Error updating diagnosis: ' + err.message)
    }
  }

  const handleDeleteDiagnosis = async (id) => {
    if (!confirm('Are you sure you want to delete this diagnosis?')) return
    try {
      await api.delete(`/diagnoses/${id}`)
      setDiagnoses(diagnoses.filter(d => d._id !== id))
      setSuccessMessage('Diagnosis deleted successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      alert('Error deleting diagnosis: ' + err.message)
    }
  }

  const getPatientName = (diagnosis) => {
    if (diagnosis.patient_id?.first_name) return `${diagnosis.patient_id.first_name} ${diagnosis.patient_id.last_name || ''}`.trim()
    if (diagnosis.patient_id?.user_id) {
      return `${diagnosis.patient_id.user_id.first_name} ${diagnosis.patient_id.user_id.last_name}`
    }
    return 'Unknown Patient'
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'resolved': return 'bg-gray-100 text-gray-800'
      case 'chronic': return 'bg-yellow-100 text-yellow-800'
      case 'ruled_out': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'primary': return 'bg-blue-100 text-blue-800'
      case 'secondary': return 'bg-purple-100 text-purple-800'
      case 'differential': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Diagnoses...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Diagnosis Management</h1>
          <p className="text-sm text-gray-500">Record and manage patient diagnoses</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Diagnosis
        </button>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="bg-white p-4 rounded-lg shadow">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search diagnoses by patient name or diagnosis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Diagnosis</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredDiagnoses.map((diagnosis) => (
              <tr key={diagnosis._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{getPatientName(diagnosis)}</div>
                      {diagnosis.patient_id?.mrn && (
                        <div className="text-xs text-gray-500">{diagnosis.patient_id.mrn}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">{diagnosis.diagnosis_name}</div>
                  {diagnosis.description && (
                    <div className="text-xs text-gray-500 truncate max-w-xs">{diagnosis.description}</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(diagnosis.type)}`}>
                    {diagnosis.type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(diagnosis.status)}`}>
                    {diagnosis.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {diagnosis.diagnosed_date ? new Date(diagnosis.diagnosed_date).toLocaleDateString() : 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    {diagnosis.status === 'active' && (
                      <button
                        onClick={() => handleUpdateDiagnosis(diagnosis._id, { status: 'resolved' })}
                        className="text-green-600 hover:text-green-900"
                        title="Mark Resolved"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteDiagnosis(diagnosis._id)}
                      className="text-red-600 hover:text-red-900"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredDiagnoses.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-16 text-center text-gray-500">
                  <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p>No diagnoses found</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <DiagnosisForm
          patients={patients}
          doctorId={doctorId}
          onClose={() => setShowForm(false)}
          onSave={handleCreateDiagnosis}
        />
      )}
    </div>
  )
}

const DiagnosisForm = ({ patients, doctorId, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: doctorId || '',
    diagnosis_code: '',
    diagnosis_name: '',
    description: '',
    type: 'primary',
    status: 'active',
    notes: '',
    appointment_id: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.patient_id || !formData.diagnosis_name) {
      alert('Please fill in required fields')
      return
    }
    const submitData = { ...formData }
    if (!submitData.appointment_id) {
      delete submitData.appointment_id
    }
    onSave(submitData)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Record New Diagnosis</h3>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Patient *</label>
                <select
                  required
                  value={formData.patient_id}
                  onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select Patient</option>
                  {patients.map(patient => (
                    <option key={patient._id || patient.id} value={patient._id || patient.id}>
                      {`${patient.first_name || ''} ${patient.last_name || ''}`.trim() || `${patient.user_id?.first_name || ''} ${patient.user_id?.last_name || ''}`.trim()} {patient.mrn ? `(${patient.mrn})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Diagnosis Name *</label>
                <input
                  type="text"
                  required
                  value={formData.diagnosis_name}
                  onChange={(e) => setFormData({ ...formData, diagnosis_name: e.target.value })}
                  placeholder="e.g., Upper Respiratory Infection"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Diagnosis Code</label>
                <input
                  type="text"
                  value={formData.diagnosis_code}
                  onChange={(e) => setFormData({ ...formData, diagnosis_code: e.target.value })}
                  placeholder="e.g., J06.9"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="primary">Primary</option>
                  <option value="secondary">Secondary</option>
                  <option value="differential">Differential</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="active">Active</option>
                  <option value="resolved">Resolved</option>
                  <option value="chronic">Chronic</option>
                  <option value="ruled_out">Ruled Out</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Clinical description of the diagnosis"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Additional clinical notes"
              />
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                Record Diagnosis
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Diagnosis