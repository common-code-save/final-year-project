import React, { useState } from 'react'
import { Calendar, FileText, TestTube, Pill, User, Clock, AlertCircle, CheckCircle, Plus } from 'lucide-react'

const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([
    { id: 1, doctor: 'Dr. Smith', date: '2024-01-20', time: '10:00 AM', type: 'Regular Checkup', status: 'scheduled' },
    { id: 2, doctor: 'Dr. Johnson', date: '2024-01-15', time: '11:30 AM', type: 'Follow-up', status: 'completed' },
    { id: 3, doctor: 'Dr. Williams', date: '2024-01-25', time: '02:00 PM', type: 'Consultation', status: 'scheduled' },
  ])
  
  const [medicalRecords, setMedicalRecords] = useState([
    { id: 1, date: '2024-01-10', doctor: 'Dr. Smith', diagnosis: 'Hypertension under control', treatment: 'Continue current medication' },
    { id: 2, date: '2024-01-05', doctor: 'Dr. Johnson', diagnosis: 'Diabetes management', treatment: 'Adjusted insulin dosage' },
    { id: 3, date: '2023-12-20', doctor: 'Dr. Williams', diagnosis: 'Routine checkup', treatment: 'No changes needed' },
  ])
  
  const [labResults, setLabResults] = useState([
    { id: 1, test: 'Complete Blood Count', date: '2024-01-08', status: 'completed', results: 'All values within normal range' },
    { id: 2, test: 'HbA1c', date: '2024-01-05', status: 'completed', results: '7.2% (slightly elevated)' },
    { id: 3, test: 'Lipid Panel', date: '2024-01-10', status: 'processing', results: 'Pending' },
  ])
  
  const [prescriptions, setPrescriptions] = useState([
    { id: 1, medication: 'Metformin', dosage: '500mg', frequency: 'Twice daily', duration: '30 days', status: 'active' },
    { id: 2, medication: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', duration: '30 days', status: 'active' },
    { id: 3, medication: 'Albuterol', dosage: '90mcg', frequency: 'As needed', duration: 'Refill as needed', status: 'completed' },
  ])

  const [showBookingForm, setShowBookingForm] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')

  const upcomingAppointments = appointments.filter(apt => apt.status === 'scheduled')
  const recentRecords = medicalRecords.slice(0, 3)
  const recentLabResults = labResults.slice(0, 3)
  const activePrescriptions = prescriptions.filter(p => p.status === 'active')

  const handleBookAppointment = (appointmentData) => {
    const newAppointment = {
      id: appointments.length + 1,
      status: 'scheduled',
      ...appointmentData
    }
    setAppointments([...appointments, newAppointment])
    setShowBookingForm(false)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'bg-yellow-100 text-yellow-800'
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'completed': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      case 'active': return 'bg-green-100 text-green-800'
      case 'processing': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Patient Dashboard</h1>
        <div className="flex space-x-3">
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
            <User className="h-4 w-4 mr-2" />
            Update Profile
          </button>
        </div>
      </div>

      {/* Patient Info Card */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center space-x-4">
          <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center">
            <User className="h-8 w-8 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">John Doe</h2>
            <p className="text-gray-500">MRN: MRN001 • Age: 34 • Blood Type: O+</p>
            <p className="text-sm text-gray-400">Last Visit: January 10, 2024</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Calendar className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Upcoming Appointments</p>
              <p className="text-2xl font-semibold text-gray-900">{upcomingAppointments.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Medical Records</p>
              <p className="text-2xl font-semibold text-gray-900">{medicalRecords.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TestTube className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Lab Tests</p>
              <p className="text-2xl font-semibold text-gray-900">{labResults.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Pill className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Prescriptions</p>
              <p className="text-2xl font-semibold text-gray-900">{activePrescriptions.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {['overview', 'appointments', 'records', 'lab-results', 'prescriptions'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1).replace('-', ' ')}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Upcoming Appointments */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Upcoming Appointments</h3>
                <div className="space-y-3">
                  {upcomingAppointments.length > 0 ? upcomingAppointments.map((apt) => (
                    <div key={apt.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-900">{apt.doctor}</p>
                          <p className="text-sm text-gray-500">{apt.date} at {apt.time}</p>
                          <p className="text-sm text-gray-500">{apt.type}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(apt.status)}`}>
                          {apt.status}
                        </span>
                      </div>
                    </div>
                  )) : (
                    <p className="text-gray-500 text-center py-4">No upcoming appointments</p>
                  )}
                </div>
              </div>

              {/* Recent Medical Records */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Medical Records</h3>
                <div className="space-y-3">
                  {recentRecords.map((record) => (
                    <div key={record.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-900">{record.diagnosis}</p>
                          <p className="text-sm text-gray-500">{record.date} • {record.doctor}</p>
                          <p className="text-sm text-gray-600 mt-1">{record.treatment}</p>
                        </div>
                        <FileText className="h-5 w-5 text-gray-400" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Prescriptions */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Active Prescriptions</h3>
                <div className="space-y-3">
                  {activePrescriptions.map((prescription) => (
                    <div key={prescription.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-900">{prescription.medication}</p>
                          <p className="text-sm text-gray-500">{prescription.dosage} • {prescription.frequency}</p>
                          <p className="text-sm text-gray-500">{prescription.duration}</p>
                        </div>
                        <Pill className="h-5 w-5 text-gray-400" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">All Appointments</h3>
                <button
                  onClick={() => setShowBookingForm(true)}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Book Appointment
                </button>
              </div>
              <div className="space-y-3">
                {appointments.map((apt) => (
                  <div key={apt.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-gray-900">{apt.doctor}</p>
                        <p className="text-sm text-gray-500">{apt.date} at {apt.time}</p>
                        <p className="text-sm text-gray-500">{apt.type}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(apt.status)}`}>
                        {apt.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'records' && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Medical History</h3>
              <div className="space-y-3">
                {medicalRecords.map((record) => (
                  <div key={record.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{record.diagnosis}</p>
                        <p className="text-sm text-gray-500">{record.date} • {record.doctor}</p>
                        <p className="text-sm text-gray-600 mt-1"><strong>Treatment:</strong> {record.treatment}</p>
                      </div>
                      <FileText className="h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'lab-results' && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Lab Results</h3>
              <div className="space-y-3">
                {labResults.map((result) => (
                  <div key={result.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{result.test}</p>
                        <p className="text-sm text-gray-500">{result.date}</p>
                        <p className="text-sm text-gray-600 mt-1"><strong>Results:</strong> {result.results}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(result.status)}`}>
                        {result.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'prescriptions' && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Prescriptions</h3>
              <div className="space-y-3">
                {prescriptions.map((prescription) => (
                  <div key={prescription.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-gray-900">{prescription.medication}</p>
                        <p className="text-sm text-gray-500">{prescription.dosage} • {prescription.frequency}</p>
                        <p className="text-sm text-gray-500">{prescription.duration}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(prescription.status)}`}>
                        {prescription.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Booking Form Modal */}
      {showBookingForm && (
        <BookingForm
          onClose={() => setShowBookingForm(false)}
          onSave={handleBookAppointment}
        />
      )}
    </div>
  )
}

const BookingForm = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({
    doctor: '',
    date: '',
    time: '',
    type: 'Regular Checkup'
  })

  const doctors = ['Dr. Smith', 'Dr. Johnson', 'Dr. Williams', 'Dr. Davis', 'Dr. Miller']
  const appointmentTypes = ['Regular Checkup', 'Follow-up', 'Consultation', 'Emergency']
  const timeSlots = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM']

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Book Appointment</h3>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Doctor</label>
              <select
                required
                value={formData.doctor}
                onChange={(e) => setFormData({...formData, doctor: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Doctor</option>
                {doctors.map(doctor => (
                  <option key={doctor} value={doctor}>{doctor}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Date</label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Time</label>
              <select
                required
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Time</option>
                {timeSlots.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Type</label>
              <select
                required
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                {appointmentTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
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
                Book Appointment
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PatientDashboard
