import React, { useState, useEffect, useRef } from 'react'
import { UserCheck, Search, CheckCircle, Clock, AlertTriangle, Camera, Upload } from 'lucide-react'
import { api, API_URL } from '../../services/api'

const CheckIn = () => {
  const [patients, setPatients] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [checkInData, setCheckInData] = useState({ priority: 'normal', notes: '' })
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const today = new Date().toISOString().split('T')[0]
      const [patientRes, apptRes] = await Promise.all([
        api.get('/reception/patients'),
        api.get('/reception/appointments', { params: { date: today } })
      ])
      if (patientRes?.data?.patients) setPatients(patientRes.data.patients)
      if (apptRes?.data?.appointments) setAppointments(apptRes.data.appointments)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const filteredPatients = patients.filter(p =>
    (`${p.first_name || ''} ${p.last_name || ''}`.trim()).toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.mrn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phone?.includes(searchTerm)
  )

  const getPatientAppointment = (patientId) => {
    return appointments.find(a => {
      const apptPatientId = a.patient_id?._id || a.patient_id?.id || a.patient_id
      return String(apptPatientId) === String(patientId) && (a.status === 'scheduled' || a.status === 'confirmed')
    })
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !selectedPatient) return
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB')
      return
    }
    try {
      setUploadingPhoto(true)
      const formData = new FormData()
      formData.append('photo', file)
      const res = await api.upload(`/reception/patients/${selectedPatient._id}/photo`, formData)
      if (res?.photo_url) {
        setSelectedPatient(prev => ({ ...prev, photo_url: res.photo_url }))
        setPatients(prev => prev.map(p => p._id === selectedPatient._id ? { ...p, photo_url: res.photo_url } : p))
      }
    } catch (err) {
      alert('Photo upload failed: ' + err.message)
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleCheckIn = async () => {
    if (!selectedPatient) return
    try {
      const appointment = getPatientAppointment(selectedPatient._id)
      await api.post('/reception/check-in', {
        patient_id: selectedPatient._id,
        doctor_id: appointment?.doctor_id?._id || appointment?.doctor_id?.id || appointment?.doctor_id || null,
        appointment_id: appointment?._id || appointment?.id || null,
        priority: checkInData.priority,
        notes: checkInData.notes
      })
      setSuccessMessage(`${selectedPatient.first_name || ''} ${selectedPatient.last_name || ''}`.trim() + ' checked in successfully!')
      setTimeout(() => setSuccessMessage(''), 4000)
      setSelectedPatient(null)
      setCheckInData({ priority: 'normal', notes: '' })
      fetchData()
    } catch (err) { alert('Error: ' + err.message) }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin mx-auto"></div>
    </div>
  )

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Patient Check-In</h1>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" /> <span className="font-medium">{successMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input type="text" placeholder="Search patient by name, MRN, or phone..." value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-teal-500" />
            </div>
          </div>

          <div className="bg-white shadow rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">MRN</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Appointment</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPatients.map((p) => {
                  const appt = getPatientAppointment(p._id)
                  return (
                    <tr key={p._id} className={`hover:bg-gray-50 ${selectedPatient?._id === p._id ? 'bg-teal-50' : ''}`}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-teal-600">{p.mrn}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        <div className="flex items-center gap-2">
                          {p.photo_url ? (
                            <img
                              src={p.photo_url.startsWith('http') ? p.photo_url : `${API_URL}${p.photo_url}`}
                              alt={`${p.first_name || ''} ${p.last_name || ''}`.trim()}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                              <UserCheck className="h-4 w-4 text-gray-500" />
                            </div>
                          )}
                          {`${p.first_name || ''} ${p.last_name || ''}`.trim()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.phone}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {appt ? (
                          <span className="text-green-600 flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {new Date(appt.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        ) : (
                          <span className="text-gray-400">Walk-in</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button onClick={() => setSelectedPatient(p)}
                          className={`px-3 py-1 text-xs rounded-md ${selectedPatient?._id === p._id ? 'bg-teal-600 text-white' : 'bg-teal-50 text-teal-700 hover:bg-teal-100'}`}>
                          Select
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6 h-fit sticky top-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-teal-600" /> Check-In Details
          </h3>
          {selectedPatient ? (
            <div className="space-y-4">
              <div className="flex flex-col items-center">
                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  {selectedPatient.photo_url ? (
                    <img
                      src={selectedPatient.photo_url.startsWith('http') ? selectedPatient.photo_url : `${API_URL}${selectedPatient.photo_url}`}
                      alt={`${selectedPatient.first_name || ''} ${selectedPatient.last_name || ''}`.trim()}
                      className="w-24 h-24 rounded-full object-cover border-4 border-teal-200"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-teal-100 flex items-center justify-center border-4 border-teal-200">
                      <UserCheck className="h-10 w-10 text-teal-600" />
                    </div>
                  )}
                  <div className="absolute inset-0 rounded-full bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    {uploadingPhoto ? (
                      <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Camera className="h-6 w-6 text-white" />
                    )}
                  </div>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                <button onClick={() => fileInputRef.current?.click()} disabled={uploadingPhoto}
                  className="mt-2 text-xs text-teal-600 hover:text-teal-800 flex items-center gap-1">
                  <Upload className="h-3 w-3" /> {uploadingPhoto ? 'Uploading...' : selectedPatient.photo_url ? 'Change Photo' : 'Upload Photo'}
                </button>
              </div>

              <div className="bg-teal-50 p-4 rounded-lg">
                <p className="font-semibold text-teal-900">{`${selectedPatient.first_name || ''} ${selectedPatient.last_name || ''}`.trim()}</p>
                <p className="text-sm text-teal-700">MRN: {selectedPatient.mrn}</p>
                <p className="text-sm text-teal-700">Phone: {selectedPatient.phone}</p>
                {selectedPatient.student_id && (
                  <p className="text-sm text-teal-700">Student ID: {selectedPatient.student_id}</p>
                )}
              </div>

              {getPatientAppointment(selectedPatient._id) && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm font-medium text-blue-900">Scheduled Appointment</p>
                  <p className="text-sm text-blue-700">{new Date(getPatientAppointment(selectedPatient._id).appointment_date).toLocaleString()}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select value={checkInData.priority} onChange={(e) => setCheckInData({ ...checkInData, priority: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500">
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={checkInData.notes} onChange={(e) => setCheckInData({ ...checkInData, notes: e.target.value })}
                  rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" placeholder="Optional notes..." />
              </div>

              <button onClick={handleCheckIn}
                className="w-full py-3 bg-teal-600 text-white rounded-md hover:bg-teal-700 font-medium flex items-center justify-center gap-2">
                <UserCheck className="h-5 w-5" /> Check In Patient
              </button>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">Select a patient to check in</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default CheckIn
