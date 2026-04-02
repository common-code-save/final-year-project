import React, { useState, useEffect, useCallback } from 'react'
import { Calendar, Search, Clock, CheckCircle, XCircle, RefreshCw, Eye } from 'lucide-react'
import { api } from '../../services/api'

const Appointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterDate, setFilterDate] = useState('')
  const [showDetails, setShowDetails] = useState(null)

  const fetchAppointments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (filterStatus !== 'all') params.status = filterStatus
      if (filterDate) params.date = filterDate
      if (searchTerm) params.search = searchTerm

      const result = await api.get('/appointments', { params })
      if (result?.data) {
        setAppointments(result.data.appointments || result.data || [])
      }
    } catch (err) {
      console.error('Failed to fetch appointments:', err)
      setError('Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }, [filterStatus, filterDate, searchTerm])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'scheduled': return 'bg-yellow-100 text-yellow-800'
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'completed': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />
      case 'scheduled': return <Clock className="h-4 w-4" />
      case 'confirmed': return <CheckCircle className="h-4 w-4" />
      case 'completed': return <CheckCircle className="h-4 w-4" />
      case 'cancelled': return <XCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  const getPatientName = (apt) => {
    if (apt.patient_first_name) return `${apt.patient_first_name} ${apt.patient_last_name || ''}`.trim()
    if (apt.patient_name) return apt.patient_name
    if (apt.patient?.first_name) return `${apt.patient.first_name} ${apt.patient.last_name || ''}`.trim()
    return 'Unknown Patient'
  }

  const getDoctorName = (apt) => {
    if (apt.doctor_first_name) return `${apt.doctor_first_name} ${apt.doctor_last_name || ''}`.trim()
    if (apt.doctor_name) return apt.doctor_name
    if (apt.doctor?.first_name) return `Dr. ${apt.doctor.first_name} ${apt.doctor.last_name || ''}`.trim()
    return 'Unknown Doctor'
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    try {
      return new Date(dateStr).toLocaleDateString()
    } catch {
      return dateStr
    }
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return '-'
    try {
      return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return dateStr
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Appointments</h1>
          <p className="mt-1 text-sm text-gray-600">Manage appointments</p>
        </div>
        <button
          onClick={fetchAppointments}
          className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 bg-white p-4 rounded-lg shadow">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search appointments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="scheduled">Scheduled</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="h-8 w-8 text-gray-300 animate-spin" />
        </div>
      ) : appointments.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-12 text-center">
          <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No appointments found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {appointments.map((appointment) => (
            <div key={appointment.id} className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(appointment.status)}
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(appointment.status)}`}>
                    {appointment.status || 'pending'}
                  </span>
                </div>
                <button
                  onClick={() => setShowDetails(appointment)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <Eye className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">Patient</p>
                  <p className="text-sm text-gray-600">{getPatientName(appointment)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Doctor</p>
                  <p className="text-sm text-gray-600">{getDoctorName(appointment)}</p>
                </div>
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Date</p>
                    <p className="text-sm text-gray-600">{formatDate(appointment.appointment_date)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Time</p>
                    <p className="text-sm text-gray-600">{appointment.appointment_time || formatTime(appointment.appointment_date)}</p>
                  </div>
                </div>
                {appointment.reason && (
                  <div>
                    <p className="text-sm font-medium text-gray-900">Reason</p>
                    <p className="text-sm text-gray-600">{appointment.reason}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {showDetails && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Appointment Details</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">Patient</p>
                  <p className="text-sm text-gray-900">{getPatientName(showDetails)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Doctor</p>
                  <p className="text-sm text-gray-900">{getDoctorName(showDetails)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Date & Time</p>
                  <p className="text-sm text-gray-900">{formatDate(showDetails.appointment_date)} at {showDetails.appointment_time || formatTime(showDetails.appointment_date)}</p>
                </div>
                {showDetails.reason && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">Reason</p>
                    <p className="text-sm text-gray-900">{showDetails.reason}</p>
                  </div>
                )}
                {showDetails.notes && (
                  <div>
                    <p className="text-sm font-medium text-gray-700">Notes</p>
                    <p className="text-sm text-gray-900">{showDetails.notes}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-gray-700">Status</p>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(showDetails.status)}`}>
                    {showDetails.status || 'pending'}
                  </span>
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <button
                  onClick={() => setShowDetails(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Appointments
