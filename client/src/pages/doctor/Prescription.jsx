import React, { useState, useEffect } from 'react'
import { Pill, Plus, Search, Edit, Trash2, FileText, CheckCircle, AlertCircle } from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'

const Prescription = () => {
  const { user } = useAuth()
  const [prescriptions, setPrescriptions] = useState([])
  const [patients, setPatients] = useState([])
  const [doctorId, setDoctorId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [prescRes, patientsRes, doctorRes] = await Promise.all([
        api.get('/prescriptions'),
        api.get('/patients'),
        api.get('/doctors/me').catch(() => null)
      ])
      
      if (prescRes?.data) {
        const prescList = Array.isArray(prescRes.data.prescriptions) ? prescRes.data.prescriptions
          : Array.isArray(prescRes.data) ? prescRes.data : []
        setPrescriptions(prescList)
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

  const filteredPrescriptions = prescriptions.filter(prescription => {
    const patientName = `${prescription.patient_id?.first_name || ''} ${prescription.patient_id?.last_name || ''}`.trim()
      || (prescription.patient_id?.user_id ? `${prescription.patient_id.user_id.first_name} ${prescription.patient_id.user_id.last_name}` : '')
    const medication = prescription.medication_name || ''
    const mrn = prescription.patient_id?.mrn || ''
    const studentId = prescription.patient_id?.student_id || ''
    return patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medication.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mrn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentId.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const handleCreatePrescription = async (prescriptionData) => {
    try {
      const result = await api.post('/prescriptions', prescriptionData)
      if (!result) return
      
      setSuccessMessage('Prescription created and sent to pharmacy!')
      setTimeout(() => setSuccessMessage(''), 3000)
      
      setShowPrescriptionForm(false)
      fetchData()
    } catch (err) {
      alert('Error creating prescription: ' + err.message)
    }
  }

  const handleUpdatePrescription = async (id, updates) => {
    try {
      await api.put(`/prescriptions/${id}`, updates)
      setSuccessMessage('Prescription updated successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      fetchData()
    } catch (err) {
      alert('Error updating prescription: ' + err.message)
    }
  }

  const handleDeletePrescription = async (id) => {
    if (!confirm('Are you sure you want to delete this prescription?')) return
    try {
      await api.delete(`/prescriptions/${id}`)
      setPrescriptions(prescriptions.filter(p => p._id !== id))
      setSuccessMessage('Prescription deleted successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      alert('Error deleting prescription: ' + err.message)
    }
  }

  const getPatientName = (prescription) => {
    if (prescription.patient_id?.first_name) return `${prescription.patient_id.first_name} ${prescription.patient_id.last_name || ''}`.trim()
    if (prescription.patient_id?.user_id) {
      return `${prescription.patient_id.user_id.first_name} ${prescription.patient_id.user_id.last_name}`
    }
    return 'Unknown Patient'
  }

  const getDoctorName = (prescription) => {
    if (prescription.doctor_id?.user_id) {
      return `${prescription.doctor_id.user_id.first_name} ${prescription.doctor_id.user_id.last_name}`
    }
    return 'Unknown Doctor'
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Prescriptions...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Prescription Management</h1>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowPrescriptionForm(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Prescription
          </button>
        </div>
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

      {/* Filters */}
      <div className="flex gap-4 bg-white p-4 rounded-lg shadow">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
              type="text"
              placeholder="Search by Student ID, MRN, patient name, or medication..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Prescriptions Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Medication</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dosage & Frequency</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredPrescriptions.map((prescription) => (
              <tr key={prescription._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{getPatientName(prescription)}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{prescription.medication_name}</div>
                  <div className="text-sm text-gray-500">{prescription.instructions}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{prescription.dosage}</div>
                  <div className="text-sm text-gray-500">{prescription.frequency}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {prescription.duration}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    prescription.status === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : prescription.status === 'completed'
                      ? 'bg-gray-100 text-gray-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {prescription.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    {prescription.status === 'active' && (
                      <button 
                        onClick={() => handleUpdatePrescription(prescription._id, { status: 'completed' })}
                        className="text-gray-600 hover:text-gray-900"
                        title="Mark Completed"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </button>
                    )}
                    <button 
                      onClick={() => handleDeletePrescription(prescription._id)}
                      className="text-red-600 hover:text-red-900"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredPrescriptions.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <Search className="h-12 w-12 text-gray-300" />
                    <p className="text-gray-500 font-medium">No record found</p>
                    <p className="text-gray-400 text-sm">Try a different search term</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Prescription Form Modal */}
      {showPrescriptionForm && (
        <PrescriptionForm
          patients={patients}
          doctorId={doctorId}
          onClose={() => setShowPrescriptionForm(false)}
          onSave={handleCreatePrescription}
        />
      )}
    </div>
  )
}

const PrescriptionForm = ({ patients, doctorId, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: doctorId || '',
    medication_name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: ''
  })

  const frequencies = [
    'Once daily', 'Twice daily', 'Three times daily', 'Four times daily',
    'Every 4 hours', 'Every 6 hours', 'Every 8 hours', 'Every 12 hours',
    'As needed', 'At bedtime', 'With meals', 'Before meals'
  ]

  const durations = [
    '3 days', '5 days', '7 days', '10 days', '14 days', '21 days', '30 days',
    '60 days', '90 days', '6 months', '1 year', 'Refill as needed'
  ]

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.patient_id || !formData.medication_name || !formData.dosage || !formData.frequency || !formData.duration) {
      alert('Please fill in all required fields')
      return
    }
    if (!formData.doctor_id) {
      alert('Doctor record not found. Please make sure you have a doctor profile.')
      return
    }
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Create New Prescription</h3>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Patient *</label>
                <select
                  required
                  value={formData.patient_id}
                  onChange={(e) => setFormData({...formData, patient_id: e.target.value})}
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
                <label className="block text-sm font-medium text-gray-700">Medication *</label>
                <input
                  type="text"
                  required
                  value={formData.medication_name}
                  onChange={(e) => setFormData({...formData, medication_name: e.target.value})}
                  placeholder="e.g., Metformin"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Dosage *</label>
                <input
                  type="text"
                  required
                  value={formData.dosage}
                  onChange={(e) => setFormData({...formData, dosage: e.target.value})}
                  placeholder="e.g., 500mg"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Frequency *</label>
                <select
                  required
                  value={formData.frequency}
                  onChange={(e) => setFormData({...formData, frequency: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select Frequency</option>
                  {frequencies.map(freq => (
                    <option key={freq} value={freq}>{freq}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Duration *</label>
                <select
                  required
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select Duration</option>
                  {durations.map(dur => (
                    <option key={dur} value={dur}>{dur}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Instructions</label>
              <textarea
                value={formData.instructions}
                onChange={(e) => setFormData({...formData, instructions: e.target.value})}
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Special instructions for taking the medication"
              />
            </div>
            <div className="flex justify-end space-x-3">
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
                Create Prescription
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Prescription
