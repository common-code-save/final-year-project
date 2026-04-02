import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, Search, Plus, Edit, Eye, Clock, User, CheckCircle, XCircle, RefreshCw, BarChart3, Filter } from 'lucide-react'
import { api } from '../../services/api'

const AppointmentManagement = () => {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterDate, setFilterDate] = useState('')
  const [filterDoctor, setFilterDoctor] = useState('all')
  const [showDetails, setShowDetails] = useState(null)
  const [stats, setStats] = useState({})
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 })

  const fetchAppointments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
      }
      if (filterStatus !== 'all') params.status = filterStatus
      if (filterDate) params.date = filterDate
      if (searchTerm) params.search = searchTerm

      const [apptsRes, statsRes, doctorsRes] = await Promise.all([
        api.get('/appointments', { params }),
        api.get('/appointments/stats', { params: filterDate ? { start_date: filterDate, end_date: filterDate } : {} }).catch(() => null),
        api.get('/doctors').catch(() => null)
      ])

      if (apptsRes?.data) {
        let apptList = apptsRes.data.appointments || apptsRes.data.data?.appointments || apptsRes.data.data || []

        if (filterDoctor !== 'all') {
          apptList = apptList.filter(apt => {
            const docId = apt.doctor_id?._id || apt.doctor_id?.id || apt.doctor_id
            return String(docId) === String(filterDoctor)
          })
        }

        setAppointments(Array.isArray(apptList) ? apptList : [])
        if (apptsRes.data.pagination) {
          setPagination(prev => ({
            ...prev,
            total: apptsRes.data.pagination.total || 0,
            pages: apptsRes.data.pagination.pages || 0,
          }))
        }
      }

      if (statsRes?.data?.data?.stats) {
        setStats(statsRes.data.data.stats)
      } else if (statsRes?.data?.stats) {
        setStats(statsRes.data.stats)
      }

      if (doctorsRes?.data?.doctors) {
        setDoctors(doctorsRes.data.doctors)
      }
    } catch (err) {
      console.error('Failed to fetch appointments:', err)
      setError('Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }, [pagination.page, pagination.limit, filterStatus, filterDate, filterDoctor, searchTerm])

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      await api.put(`/appointments/${appointmentId}`, { status: newStatus })
      setAppointments(appointments.map(apt => {
        const id = apt.id || apt._id
        return id === appointmentId ? { ...apt, status: newStatus } : apt
      }))
      fetchAppointments()
    } catch (err) {
      console.error('Failed to update appointment status:', err)
      alert('Failed to update appointment status')
    }
  }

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

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    try { return new Date(dateStr).toLocaleDateString() } catch { return dateStr }
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return '-'
    try { return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } catch { return dateStr }
  }

  const getPatientName = (apt) => {
    if (apt.patient_first_name) return `${apt.patient_first_name} ${apt.patient_last_name || ''}`.trim()
    if (apt.patient_name) return apt.patient_name
    if (apt.patient_id?.first_name) return `${apt.patient_id.first_name} ${apt.patient_id.last_name || ''}`.trim()
    if (apt.patient_id?.user_id) return `${apt.patient_id.user_id.first_name} ${apt.patient_id.user_id.last_name}`
    return 'Unknown Patient'
  }

  const getDoctorName = (apt) => {
    if (apt.doctor_first_name) return `${apt.doctor_first_name} ${apt.doctor_last_name || ''}`.trim()
    if (apt.doctor_name) return apt.doctor_name
    if (apt.doctor_id?.first_name) return `Dr. ${apt.doctor_id.first_name} ${apt.doctor_id.last_name || ''}`.trim()
    if (apt.doctor_id?.user_id) return `Dr. ${apt.doctor_id.user_id.first_name} ${apt.doctor_id.user_id.last_name}`
    return 'Unknown Doctor'
  }

  const totalAppointments = (stats.pending || 0) + (stats.scheduled || 0) + (stats.confirmed || 0) + (stats.completed || 0) + (stats.cancelled || 0)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Appointment Management</h1>
        <div className="flex space-x-2">
          <button onClick={() => navigate('/dashboard')}
            className="px-4 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md">
            Back to Dashboard
          </button>
          <button onClick={fetchAppointments}
            className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Total</p>
              <p className="text-2xl font-bold text-gray-900">{totalAppointments}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-gray-300" />
          </div>
        </div>
        {['pending', 'scheduled', 'confirmed', 'completed', 'cancelled'].map((status) => (
          <div key={status} className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">{status}</p>
                <p className="text-2xl font-bold text-gray-900">{stats[status] || 0}</p>
              </div>
              <div className={`p-2 rounded-lg ${getStatusColor(status)}`}>
                {getStatusIcon(status)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 bg-white p-4 rounded-lg shadow">
        <div className="flex-1 min-w-[200px]">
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
        <select
          value={filterDoctor}
          onChange={(e) => setFilterDoctor(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Doctors</option>
          {doctors.map(d => (
            <option key={d.id || d._id} value={d.id || d._id}>
              Dr. {d.user_id?.first_name || d.first_name} {d.user_id?.last_name || d.last_name} - {d.specialization || 'General'}
            </option>
          ))}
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
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {appointments.map((appointment) => {
              const aptId = appointment.id || appointment._id
              return (
              <div key={aptId} className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(appointment.status)}
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(appointment.status)}`}>
                      {appointment.status}
                    </span>
                  </div>
                  <button onClick={() => setShowDetails(appointment)} className="text-blue-600 hover:text-blue-800">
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
                      <p className="text-sm text-gray-600">{formatTime(appointment.appointment_date)}</p>
                    </div>
                  </div>
                  {appointment.reason && (
                    <div>
                      <p className="text-sm font-medium text-gray-900">Reason</p>
                      <p className="text-sm text-gray-600">{appointment.reason}</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex space-x-2">
                  {(appointment.status === 'pending' || appointment.status === 'scheduled') && (
                    <button
                      onClick={() => handleStatusChange(aptId, 'confirmed')}
                      className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Confirm
                    </button>
                  )}
                  {appointment.status === 'confirmed' && (
                    <button
                      onClick={() => handleStatusChange(aptId, 'completed')}
                      className="flex-1 px-3 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      Complete
                    </button>
                  )}
                  {(appointment.status === 'pending' || appointment.status === 'scheduled' || appointment.status === 'confirmed') && (
                    <button
                      onClick={() => handleStatusChange(aptId, 'cancelled')}
                      className="flex-1 px-3 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
              )
            })}
          </div>

          {pagination.pages > 1 && (
            <div className="flex justify-center items-center space-x-4">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                disabled={pagination.page === 1}
                className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.pages} ({pagination.total} total)
              </span>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.pages, prev.page + 1) }))}
                disabled={pagination.page === pagination.pages}
                className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Appointment Details Modal */}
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
                  <p className="text-sm text-gray-900">{formatDate(showDetails.appointment_date)} at {formatTime(showDetails.appointment_date)}</p>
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
                    {showDetails.status}
                  </span>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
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

export default AppointmentManagement
