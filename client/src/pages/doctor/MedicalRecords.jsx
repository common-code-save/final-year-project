import React, { useState, useEffect } from 'react'
import { FileText, Plus, Search, User, CheckCircle, AlertCircle, Eye, Stethoscope } from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'

const MedicalRecords = () => {
  const { user } = useAuth()
  const [records, setRecords] = useState([])
  const [patients, setPatients] = useState([])
  const [doctorId, setDoctorId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [viewRecord, setViewRecord] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [recordsRes, patientsRes, doctorRes] = await Promise.all([
        api.get('/medical-records'),
        api.get('/patients'),
        api.get('/doctors/me').catch(() => null)
      ])

      if (recordsRes?.data) {
        const list = Array.isArray(recordsRes.data.medicalRecords) ? recordsRes.data.medicalRecords
          : Array.isArray(recordsRes.data) ? recordsRes.data : []
        setRecords(list)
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

  const handleCreateRecord = async (recordData) => {
    try {
      await api.post('/medical-records', recordData)
      setSuccessMessage('Medical record created successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowForm(false)
      fetchData()
    } catch (err) {
      alert('Error creating medical record: ' + err.message)
    }
  }

  const filteredRecords = records.filter(record => {
    const patientName = `${record.patient_id?.first_name || ''} ${record.patient_id?.last_name || ''}`.trim()
      || (record.patient_id?.user_id ? `${record.patient_id.user_id.first_name} ${record.patient_id.user_id.last_name}` : '')
    return patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (record.chief_complaint || '').toLowerCase().includes(searchTerm.toLowerCase())
  })

  const getPatientName = (record) => {
    if (record.patient_id?.first_name) return `${record.patient_id.first_name} ${record.patient_id.last_name || ''}`.trim()
    if (record.patient_id?.user_id) {
      return `${record.patient_id.user_id.first_name} ${record.patient_id.user_id.last_name}`
    }
    return 'Unknown Patient'
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'consultation': return 'bg-blue-100 text-blue-800'
      case 'follow_up': return 'bg-green-100 text-green-800'
      case 'emergency': return 'bg-red-100 text-red-800'
      case 'lab_work': return 'bg-purple-100 text-purple-800'
      case 'referral': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Medical Records...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Medical Records</h1>
          <p className="text-sm text-gray-500">View and manage patient medical records (SOAP notes)</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Record
        </button>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      <div className="bg-white p-4 rounded-lg shadow">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search records by patient name or chief complaint..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Chief Complaint</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredRecords.map((record) => (
              <tr key={record._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{getPatientName(record)}</div>
                      {record.patient_id?.mrn && (
                        <div className="text-xs text-gray-500">{record.patient_id.mrn}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(record.record_type)}`}>
                    {record.record_type?.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900 max-w-xs truncate">{record.chief_complaint || 'N/A'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {record.record_date ? new Date(record.record_date).toLocaleDateString() : 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => setViewRecord(record)}
                    className="text-blue-600 hover:text-blue-900"
                    title="View Record"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-16 text-center text-gray-500">
                  <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p>No medical records found</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <MedicalRecordForm
          patients={patients}
          doctorId={doctorId}
          onClose={() => setShowForm(false)}
          onSave={handleCreateRecord}
        />
      )}

      {viewRecord && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Medical Record Details</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="text-sm text-gray-500">Patient:</span> <span className="text-sm font-medium">{getPatientName(viewRecord)}</span></div>
                <div><span className="text-sm text-gray-500">Type:</span> <span className="text-sm font-medium capitalize">{viewRecord.record_type?.replace('_', ' ')}</span></div>
                <div><span className="text-sm text-gray-500">Date:</span> <span className="text-sm font-medium">{viewRecord.record_date ? new Date(viewRecord.record_date).toLocaleString() : 'N/A'}</span></div>
              </div>
              {viewRecord.chief_complaint && (
                <div><span className="text-sm font-medium text-gray-700">Chief Complaint:</span><p className="text-sm text-gray-600 mt-1">{viewRecord.chief_complaint}</p></div>
              )}
              {viewRecord.history_of_present_illness && (
                <div><span className="text-sm font-medium text-gray-700">History of Present Illness:</span><p className="text-sm text-gray-600 mt-1">{viewRecord.history_of_present_illness}</p></div>
              )}
              {viewRecord.physical_examination && (
                <div><span className="text-sm font-medium text-gray-700">Physical Examination:</span><p className="text-sm text-gray-600 mt-1">{viewRecord.physical_examination}</p></div>
              )}
              {viewRecord.assessment && (
                <div><span className="text-sm font-medium text-gray-700">Assessment:</span><p className="text-sm text-gray-600 mt-1">{viewRecord.assessment}</p></div>
              )}
              {viewRecord.plan && (
                <div><span className="text-sm font-medium text-gray-700">Plan:</span><p className="text-sm text-gray-600 mt-1">{viewRecord.plan}</p></div>
              )}
              {viewRecord.notes && (
                <div><span className="text-sm font-medium text-gray-700">Notes:</span><p className="text-sm text-gray-600 mt-1">{viewRecord.notes}</p></div>
              )}
            </div>
            <div className="flex justify-end mt-6">
              <button onClick={() => setViewRecord(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const MedicalRecordForm = ({ patients, doctorId, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    patient_id: '',
    record_type: 'consultation',
    chief_complaint: '',
    history_of_present_illness: '',
    physical_examination: '',
    assessment: '',
    plan: '',
    notes: '',
    is_confidential: false
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.patient_id || !formData.chief_complaint) {
      alert('Please fill in required fields')
      return
    }
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-3xl shadow-lg rounded-md bg-white">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
          <Stethoscope className="h-5 w-5" /> SOAP Note - New Medical Record
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Patient *</label>
              <select required value={formData.patient_id}
                onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                <option value="">Select Patient</option>
                {patients.map(p => (
                  <option key={p._id || p.id} value={p._id || p.id}>
                    {`${p.first_name || ''} ${p.last_name || ''}`.trim() || `${p.user_id?.first_name || ''} ${p.user_id?.last_name || ''}`.trim()} {p.mrn ? `(${p.mrn})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Record Type</label>
              <select value={formData.record_type}
                onChange={(e) => setFormData({ ...formData, record_type: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                <option value="consultation">Consultation</option>
                <option value="follow_up">Follow Up</option>
                <option value="emergency">Emergency</option>
                <option value="lab_work">Lab Work</option>
                <option value="referral">Referral</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">S - Subjective (Chief Complaint) *</label>
            <textarea required value={formData.chief_complaint}
              onChange={(e) => setFormData({ ...formData, chief_complaint: e.target.value })}
              rows={2} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Patient's main complaint and history of present illness" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">H - History of Present Illness</label>
            <textarea value={formData.history_of_present_illness}
              onChange={(e) => setFormData({ ...formData, history_of_present_illness: e.target.value })}
              rows={3} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Detailed history of the presenting complaint" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">O - Objective (Physical Examination)</label>
            <textarea value={formData.physical_examination}
              onChange={(e) => setFormData({ ...formData, physical_examination: e.target.value })}
              rows={3} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Physical examination findings" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">A - Assessment</label>
            <textarea value={formData.assessment}
              onChange={(e) => setFormData({ ...formData, assessment: e.target.value })}
              rows={2} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Clinical assessment and diagnosis" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">P - Plan</label>
            <textarea value={formData.plan}
              onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
              rows={2} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Treatment plan, prescriptions, follow-up instructions" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Additional Notes</label>
            <textarea value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Any additional notes" />
          </div>

          <div className="flex items-center">
            <input type="checkbox" id="confidential" checked={formData.is_confidential}
              onChange={(e) => setFormData({ ...formData, is_confidential: e.target.checked })}
              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
            <label htmlFor="confidential" className="ml-2 text-sm text-gray-700">Mark as confidential</label>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
              Cancel
            </button>
            <button type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
              Save Record
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default MedicalRecords