import React, { useState, useEffect } from 'react'
import { Calendar, Plus, Search, Clock, User, CheckCircle, XCircle, RefreshCw } from 'lucide-react'
import { api } from '../../services/api'

const ReceptionistAppointments = () => {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0])
  const [successMessage, setSuccessMessage] = useState('')
  const [formData, setFormData] = useState({
    patient_id: '', doctor_id: '', appointment_date: '', reason: '', notes: ''
  })

  useEffect(() => { fetchData() }, [filterDate])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [apptRes, patientRes, doctorRes] = await Promise.all([
        api.get('/reception/appointments', { params: { date: filterDate } }),
        api.get('/reception/patients'),
        api.get('/doctors')
      ])
      if (apptRes?.data?.appointments) setAppointments(apptRes.data.appointments)
      else if (apptRes?.data?.data?.appointments) setAppointments(apptRes.data.data.appointments)
      if (patientRes?.data?.patients) setPatients(patientRes.data.patients)
      else if (patientRes?.data?.data?.patients) setPatients(patientRes.data.data.patients)
      if (doctorRes?.data?.doctors) setDoctors(doctorRes.data.doctors)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const handleBook = async (e) => {
    e.preventDefault()
    try {
      await api.post('/reception/appointments', formData)
      setSuccessMessage('Appointment booked successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowModal(false)
      setFormData({ patient_id: '', doctor_id: '', appointment_date: '', reason: '', notes: '' })
      fetchData()
    } catch (err) { alert('Error: ' + err.message) }
  }

  const handleCancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return
    try {
      await api.patch(`/reception/appointments/${id}/cancel`)
      setSuccessMessage('Appointment cancelled')
      setTimeout(() => setSuccessMessage(''), 3000)
      fetchData()
    } catch (err) { alert('Error: ' + err.message) }
  }

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/reception/appointments/${id}`, { status })
      setSuccessMessage('Status updated!')
      setTimeout(() => setSuccessMessage(''), 3000)
      fetchData()
    } catch (err) { alert('Error: ' + err.message) }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800'
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPatientName = (appt) => {
    if (appt.patient_id?.first_name) return `${appt.patient_id.first_name} ${appt.patient_id.last_name || ''}`.trim()
    if (appt.patient_id?.user_id) return `${appt.patient_id.user_id.first_name} ${appt.patient_id.user_id.last_name}`
    return 'Unknown'
  }

  const getDoctorName = (appt) => {
    if (appt.doctor_id?.user_id) return `Dr. ${appt.doctor_id.user_id.first_name} ${appt.doctor_id.user_id.last_name}`
    if (appt.doctor_id?.first_name) return `Dr. ${appt.doctor_id.first_name} ${appt.doctor_id.last_name}`
    return 'Unknown'
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin mx-auto"></div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Appointment Management</h1>
        <div className="flex gap-3">
          <button onClick={fetchData} className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">
            <Plus className="h-4 w-4 mr-2" /> Book Appointment
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" /> <span className="font-medium">{successMessage}</span>
        </div>
      )}

      <div className="bg-white p-4 rounded-lg shadow flex gap-4 items-center">
        <label className="text-sm font-medium text-gray-700">Filter by Date:</label>
        <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Doctor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date & Time</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {appointments.map((appt) => {
              const apptId = appt.id || appt._id
              return (
              <tr key={apptId} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{getPatientName(appt)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getDoctorName(appt)} {appt.doctor_id?.specialization ? `- ${appt.doctor_id.specialization}` : ''}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {appt.appointment_date ? new Date(appt.appointment_date).toLocaleString() : 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(appt.status)}`}>{appt.status}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm flex gap-2">
                  {(appt.status === 'pending' || appt.status === 'scheduled') && (
                    <button onClick={() => handleStatusUpdate(apptId, 'confirmed')}
                      className="text-green-600 hover:text-green-900" title="Confirm"><CheckCircle className="h-4 w-4" /></button>
                  )}
                  {(appt.status === 'pending' || appt.status === 'scheduled' || appt.status === 'confirmed') && (
                    <button onClick={() => handleCancel(apptId)}
                      className="text-red-600 hover:text-red-900" title="Cancel"><XCircle className="h-4 w-4" /></button>
                  )}
                </td>
              </tr>
              )
            })}
            {appointments.length === 0 && (
              <tr><td colSpan="5" className="px-6 py-16 text-center text-gray-500">No appointments for this date</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-8 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Book New Appointment</h3>
            <form onSubmit={handleBook} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
                <select required value={formData.patient_id} onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500">
                  <option value="">Select Patient</option>
                  {patients.map(p => (
                    <option key={p.id || p._id} value={p.id || p._id}>{p.first_name} {p.last_name} {p.mrn ? `(${p.mrn})` : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Doctor *</label>
                <select required value={formData.doctor_id} onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500">
                  <option value="">Select Doctor</option>
                  {doctors.map(d => (
                    <option key={d.id || d._id} value={d.id || d._id}>
                      Dr. {d.user_id?.first_name || d.first_name} {d.user_id?.last_name || d.last_name} - {d.specialization || 'General'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time *</label>
                <input type="datetime-local" required value={formData.appointment_date}
                  onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <textarea value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm text-white bg-teal-600 rounded-md hover:bg-teal-700">Book Appointment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReceptionistAppointments
