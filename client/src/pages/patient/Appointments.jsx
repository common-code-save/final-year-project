import React, { useState, useEffect } from 'react'
import { Calendar, Clock, User, Search, CheckCircle, XCircle, AlertCircle, Loader2, RefreshCw, Edit } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import appointmentService from '../../services/appointmentService'
import patientService from '../../services/patientService'
import { api } from '../../services/api'
import toast from 'react-hot-toast'

const PatientAppointments = () => {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [processingId, setProcessingId] = useState(null)
  const [showRescheduleModal, setShowRescheduleModal] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [rescheduleData, setRescheduleData] = useState({ appointment_date: '', reason: '' })

  useEffect(() => {
    fetchData()
  }, [user])

  const fetchData = async () => {
    try {
      setLoading(true)

      let patientId = null
      try {
        const patientRes = await patientService.getPatientByUserId(user._id || user.id)
        const patient = patientRes.data
        patientId = patient?._id || patient?.id
      } catch (patientErr) {
        console.warn('Patient record not found, trying user ID directly:', patientErr.message)
      }

      if (!patientId) {
        patientId = user._id || user.id
      }

      const [appointmentsRes, doctorsRes] = await Promise.all([
        appointmentService.getAppointmentsByPatient(patientId, { limit: 100 }),
        api.get('/doctors').catch(() => ({ data: { doctors: [] } }))
      ])

      setAppointments(appointmentsRes.data?.appointments || appointmentsRes.appointments || [])
      setDoctors(doctorsRes?.data?.doctors || [])
    } catch (error) {
      console.error('Error fetching appointments:', error)
      toast.error(error.message || 'Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return
    try {
      setProcessingId(appointmentId)
      await appointmentService.updateAppointment(appointmentId, { status: 'cancelled' })
      toast.success('Appointment cancelled successfully')
      fetchData()
    } catch (error) {
      console.error('Error cancelling appointment:', error)
      toast.error('Failed to cancel appointment')
    } finally {
      setProcessingId(null)
    }
  }

  const handleOpenReschedule = (appointment) => {
    setSelectedAppointment(appointment)
    setRescheduleData({
      appointment_date: appointment.appointment_date ? new Date(appointment.appointment_date).toISOString().slice(0, 16) : '',
      reason: appointment.reason || ''
    })
    setShowRescheduleModal(true)
  }

  const handleReschedule = async (e) => {
    e.preventDefault()
    if (!selectedAppointment) return
    try {
      setProcessingId(selectedAppointment.id || selectedAppointment._id)
      await appointmentService.updateAppointment(selectedAppointment.id || selectedAppointment._id, {
        appointment_date: rescheduleData.appointment_date,
        reason: rescheduleData.reason,
        status: 'pending'
      })
      toast.success('Appointment rescheduled successfully')
      setShowRescheduleModal(false)
      setSelectedAppointment(null)
      fetchData()
    } catch (error) {
      console.error('Error rescheduling appointment:', error)
      toast.error('Failed to reschedule appointment')
    } finally {
      setProcessingId(null)
    }
  }

  const filteredAppointments = appointments.filter(apt => {
    const doctorName = `${apt.doctor_id?.user_id?.first_name || ''} ${apt.doctor_id?.user_id?.last_name || ''}`.toLowerCase()
    const doctorSpec = (apt.doctor_id?.specialization || '').toLowerCase()
    const matchesSearch = doctorName.includes(searchTerm.toLowerCase()) ||
      doctorSpec.includes(searchTerm.toLowerCase()) ||
      (apt.reason || '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || apt.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-800'
      case 'scheduled': return 'bg-blue-100 text-blue-800'
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <AlertCircle className="h-4 w-4 text-amber-500" />
      case 'confirmed': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'cancelled': return <XCircle className="h-4 w-4 text-red-500" />
      default: return <Clock className="h-4 w-4 text-blue-500" />
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  const canModify = (apt) => apt.status === 'pending' || apt.status === 'scheduled' || apt.status === 'confirmed'

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">My Appointments</h1>
          <p className="mt-1 text-sm text-gray-600">View and manage your scheduled appointments</p>
        </div>
        <button onClick={fetchData}
          className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="flex gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by doctor name or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="scheduled">Scheduled</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No appointments found</h3>
          <p className="text-gray-500 text-sm">Visit the reception desk to book an appointment.</p>
        </div>
      ) : (
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAppointments.map((apt) => (
                <tr key={apt.id || apt._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-9 w-9 bg-emerald-100 rounded-full flex items-center justify-center">
                        <User className="h-4 w-4 text-emerald-600" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">
                          Dr. {apt.doctor_id?.user_id?.first_name || ''} {apt.doctor_id?.user_id?.last_name || ''}
                        </div>
                        <div className="text-xs text-gray-500">{apt.doctor_id?.specialization || 'General'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{formatDate(apt.appointment_date)}</div>
                    <div className="text-xs text-gray-500">{formatTime(apt.appointment_date)}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">{apt.reason || 'No reason provided'}</div>
                    {apt.notes && <div className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{apt.notes}</div>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(apt.status)}`}>
                      {getStatusIcon(apt.status)}
                      {apt.status ? apt.status.charAt(0).toUpperCase() + apt.status.slice(1) : 'Unknown'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {canModify(apt) && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleOpenReschedule(apt)}
                          disabled={processingId === (apt.id || apt._id)}
                          className="inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 disabled:opacity-50"
                        >
                          <Edit className="h-3 w-3 mr-1" />
                          Reschedule
                        </button>
                        <button
                          onClick={() => handleCancelAppointment(apt.id || apt._id)}
                          disabled={processingId === (apt.id || apt._id)}
                          className="inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-red-700 bg-red-50 rounded-lg hover:bg-red-100 disabled:opacity-50"
                        >
                          {processingId === (apt.id || apt._id) ? (
                            <Loader2 className="h-3 w-3 animate-spin mr-1" />
                          ) : (
                            <XCircle className="h-3 w-3 mr-1" />
                          )}
                          Cancel
                        </button>
                      </div>
                    )}
                    {!canModify(apt) && (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showRescheduleModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Reschedule Appointment</h3>
            <div className="mb-4 p-3 bg-gray-50 rounded text-sm">
              <p><strong>Current:</strong> {formatDate(selectedAppointment.appointment_date)} at {formatTime(selectedAppointment.appointment_date)}</p>
              <p><strong>Doctor:</strong> Dr. {selectedAppointment.doctor_id?.user_id?.first_name || ''} {selectedAppointment.doctor_id?.user_id?.last_name || ''}</p>
            </div>
            <form onSubmit={handleReschedule} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Date & Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={rescheduleData.appointment_date}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, appointment_date: e.target.value })}
                  min={new Date().toISOString().slice(0, 16)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <textarea
                  value={rescheduleData.reason}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, reason: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Reason for visit"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => { setShowRescheduleModal(false); setSelectedAppointment(null) }}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processingId}
                  className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {processingId ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Reschedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default PatientAppointments
