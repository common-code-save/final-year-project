import React, { useState, useEffect, useCallback } from 'react'
import { Calendar, Clock, User, Search, CheckCircle, XCircle, Eye, Plus, RefreshCw, AlertCircle } from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'

const DoctorAppointments = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('today')
  const [searchTerm, setSearchTerm] = useState('')
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [doctorId, setDoctorId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [patients, setPatients] = useState([])

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const doctorRes = await api.get('/doctors/me').catch(() => null)
      let docId = null
      if (doctorRes?.data?.doctor) {
        docId = doctorRes.data.doctor._id || doctorRes.data.doctor.id
        setDoctorId(docId)
      }

      const [apptsRes, patientsRes] = await Promise.all([
        api.get('/appointments', { params: { limit: 100 } }).catch(() => null),
        api.get('/patients', { params: { limit: 100 } }).catch(() => null)
      ])

      if (apptsRes?.data) {
        const appts = apptsRes.data.appointments || apptsRes.data.data?.appointments || []
        setAppointments(Array.isArray(appts) ? appts : [])
      }

      if (patientsRes?.data) {
        const pats = patientsRes.data.patients || patientsRes.data.data?.patients || []
        setPatients(Array.isArray(pats) ? pats : [])
      }
    } catch (err) {
      setError('Failed to load appointments: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const getPatientName = (apt) => {
    if (apt.patient_id?.first_name) return `${apt.patient_id.first_name} ${apt.patient_id.last_name || ''}`.trim()
    if (apt.patient_id?.user_id) return `${apt.patient_id.user_id.first_name} ${apt.patient_id.user_id.last_name}`
    return 'Unknown Patient'
  }

  const getPatientMrn = (apt) => {
    return apt.patient_id?.mrn || apt.patient_id?.user_id?.mrn || 'N/A'
  }

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'high': case 'urgent': case 'emergency': return 'bg-red-100 text-red-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'normal': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'waiting': return 'bg-yellow-100 text-yellow-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      case 'scheduled': case 'pending': return 'bg-gray-100 text-gray-800'
      case 'in_progress': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  const today = new Date().toISOString().split('T')[0]

  const filteredAppointments = appointments.filter(apt => {
    const patientName = getPatientName(apt)
    const mrn = getPatientMrn(apt)
    return patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mrn.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const todayAppointments = filteredAppointments.filter(apt => {
    const aptDate = new Date(apt.appointment_date).toISOString().split('T')[0]
    return aptDate === today
  })

  const upcomingAppointments = filteredAppointments.filter(apt => {
    const aptDate = new Date(apt.appointment_date).toISOString().split('T')[0]
    return aptDate > today
  })

  const pastAppointments = filteredAppointments.filter(apt => {
    const aptDate = new Date(apt.appointment_date).toISOString().split('T')[0]
    return aptDate < today
  })

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}`, { status })
      setSuccessMessage(`Appointment ${status}!`)
      setTimeout(() => setSuccessMessage(''), 3000)
      fetchData()
    } catch (err) {
      alert('Error updating appointment: ' + err.message)
    }
  }

  const handleCreateAppointment = async (formData) => {
    try {
      await api.post('/appointments', formData)
      setSuccessMessage('Appointment created successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowForm(false)
      fetchData()
    } catch (err) {
      alert('Error creating appointment: ' + err.message)
    }
  }

  const renderAppointmentList = (list) => (
    <div className="space-y-3">
      {list.map((apt) => (
        <div key={apt._id || apt.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-medium text-gray-900">{getPatientName(apt)}</h4>
                  <span className="text-sm text-gray-500">({getPatientMrn(apt)})</span>
                </div>
                <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                  <span className="flex items-center"><Calendar className="h-3 w-3 mr-1" />{formatDate(apt.appointment_date)}</span>
                  <span className="flex items-center"><Clock className="h-3 w-3 mr-1" />{formatTime(apt.appointment_date)}</span>
                </div>
                {apt.reason && <p className="text-sm text-gray-600 mt-1">{apt.reason}</p>}
                {apt.notes && <p className="text-xs text-gray-400 mt-1">{apt.notes}</p>}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(apt.status)}`}>
                {apt.status}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-end space-x-2 mt-3 pt-3 border-t border-gray-100">
            {(apt.status === 'pending' || apt.status === 'scheduled' || apt.status === 'waiting') && (
              <>
                <button
                  onClick={() => handleUpdateStatus(apt._id || apt.id, 'confirmed')}
                  className="flex items-center text-green-600 hover:text-green-800 text-sm"
                >
                  <CheckCircle className="h-4 w-4 mr-1" />Confirm
                </button>
                <button
                  onClick={() => handleUpdateStatus(apt._id || apt.id, 'cancelled')}
                  className="flex items-center text-red-600 hover:text-red-800 text-sm"
                >
                  <XCircle className="h-4 w-4 mr-1" />Cancel
                </button>
              </>
            )}
            {(apt.status === 'confirmed') && (
              <button
                onClick={() => handleUpdateStatus(apt._id || apt.id, 'completed')}
                className="flex items-center text-blue-600 hover:text-blue-800 text-sm"
              >
                <CheckCircle className="h-4 w-4 mr-1" />Mark Completed
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Loading Appointments...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Appointments</h1>
          <p className="text-sm text-gray-500">Manage your appointment schedule</p>
        </div>
        <div className="flex items-center space-x-3">
          <button onClick={fetchData} className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50 text-sm">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button onClick={() => setShowForm(true)} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            New Appointment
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

      {/* Search */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search appointments by patient name or MRN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { key: 'today', label: `Today (${todayAppointments.length})` },
              { key: 'upcoming', label: `Upcoming (${upcomingAppointments.length})` },
              { key: 'past', label: `Past (${pastAppointments.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-6">
          {activeTab === 'today' && (todayAppointments.length > 0 ? renderAppointmentList(todayAppointments) : (
            <div className="text-center py-8">
              <Calendar className="h-10 w-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">No appointments for today</p>
            </div>
          ))}
          {activeTab === 'upcoming' && (upcomingAppointments.length > 0 ? renderAppointmentList(upcomingAppointments) : (
            <div className="text-center py-8">
              <Calendar className="h-10 w-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">No upcoming appointments</p>
            </div>
          ))}
          {activeTab === 'past' && (pastAppointments.length > 0 ? renderAppointmentList(pastAppointments) : (
            <div className="text-center py-8">
              <Calendar className="h-10 w-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">No past appointments</p>
            </div>
          ))}
        </div>
      </div>

      {/* New Appointment Modal */}
      {showForm && (
        <AppointmentForm
          patients={patients}
          doctorId={doctorId}
          onClose={() => setShowForm(false)}
          onSave={handleCreateAppointment}
        />
      )}
    </div>
  )
}

const AppointmentForm = ({ patients, doctorId, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: doctorId || '',
    appointment_date: '',
    reason: '',
    notes: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.patient_id || !formData.appointment_date) {
      alert('Please fill in required fields')
      return
    }
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Appointment</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Patient *</label>
            <select required value={formData.patient_id}
              onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
              <option value="">Select Patient</option>
              {patients.map(p => (
                <option key={p._id || p.id} value={p._id || p.id}>
                  {`${p.first_name || ''} ${p.last_name || ''}`.trim()} {p.mrn ? `(${p.mrn})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Date & Time *</label>
            <input type="datetime-local" required value={formData.appointment_date}
              onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Reason</label>
            <input type="text" value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="e.g., Follow-up check"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Notes</label>
            <textarea value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
              Cancel
            </button>
            <button type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
              Create Appointment
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default DoctorAppointments
