import React, { useState, useEffect, useCallback } from 'react'
import {
  Calendar,
  FileText,
  TestTube,
  Pill,
  User,
  Clock,
  AlertCircle,
  CheckCircle,
  Loader2,
  Activity,
  Heart,
  Phone,
  Building2,
  MapPin,
  Mail,
  Shield,
  Stethoscope,
  Droplets,
  Apple,
  Moon,
  Zap,
  RefreshCw,
  Thermometer,
  Weight,
  Ruler,
  Eye
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import patientService from '../../services/patientService'
import logo from '../../assets/logo.png'
import activityService from '../../services/activityService'

const PatientDashboardEnhanced = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [patientInfo, setPatientInfo] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [labResults, setLabResults] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [medicalRecords, setMedicalRecords] = useState([])
  const [diagnoses, setDiagnoses] = useState([])
  const [vitalSigns, setVitalSigns] = useState([])
  const [pharmacyDispensing, setPharmacyDispensing] = useState([])
  const [stats, setStats] = useState({
    upcomingAppointments: 0,
    activePrescriptions: 0,
    totalRecords: 0,
    pendingLabResults: 0
  })
  const [activities, setActivities] = useState([])
  const [activitiesLoading, setActivitiesLoading] = useState(true)
  const [selectedRecord, setSelectedRecord] = useState(null)

  const fetchActivities = useCallback(async () => {
    try {
      const data = await activityService.getRecentActivities(6)
      const now = Date.now()
      const twentyFourHours = 24 * 60 * 60 * 1000
      const filtered = (data?.activities || []).filter(
        a => now - new Date(a.timestamp).getTime() < twentyFourHours
      )
      setActivities(filtered)
    } catch (err) {
      console.error('Failed to fetch activities:', err)
    } finally {
      setActivitiesLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user) {
      fetchDashboardData()
      setActivitiesLoading(true)
      fetchActivities()
      const interval = setInterval(fetchActivities, 5 * 60 * 1000)
      return () => clearInterval(interval)
    }
  }, [user, fetchActivities])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      const patientRes = await patientService.getPatientByUserId(user._id || user.id)
      const patient = patientRes.data
      setPatientInfo(patient)

      const patientId = patient._id || patient.id

      const fullDataRes = await patientService.getPatientFullData(patientId)
      const data = fullDataRes.data

      const appointmentsData = data.appointments || []
      const prescriptionsData = data.prescriptions || []
      const labData = data.lab_tests || []
      const medicalRecordsData = data.medical_records || []
      const diagnosesData = data.diagnoses || []
      const vitalsData = data.vital_signs || []
      const dispensingData = data.pharmacy_dispensing || []

      setAppointments(appointmentsData)
      setPrescriptions(prescriptionsData)
      setLabResults(labData)
      setMedicalRecords(medicalRecordsData)
      setDiagnoses(diagnosesData)
      setVitalSigns(vitalsData)
      setPharmacyDispensing(dispensingData)

      const upcoming = appointmentsData.filter(a =>
        a.status === 'pending' || a.status === 'scheduled' || a.status === 'confirmed'
      ).length

      const activeRx = prescriptionsData.filter(p => p.status === 'active').length

      const pendingLabs = labData.filter(l =>
        l.status === 'ordered' || l.status === 'processing' || l.status === 'sample_collected'
      ).length

      setStats({
        upcomingAppointments: upcoming,
        activePrescriptions: activeRx,
        totalRecords: appointmentsData.length,
        pendingLabResults: pendingLabs
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-800'
      case 'scheduled': return 'bg-blue-100 text-blue-800'
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      case 'active': return 'bg-green-100 text-green-800'
      case 'ordered': return 'bg-yellow-100 text-yellow-800'
      case 'processing': return 'bg-blue-100 text-blue-800'
      case 'sample_collected': return 'bg-purple-100 text-purple-800'
      case 'dispensed': return 'bg-green-100 text-green-800'
      case 'partial': return 'bg-orange-100 text-orange-800'
      case 'resolved': return 'bg-gray-100 text-gray-800'
      case 'chronic': return 'bg-yellow-100 text-yellow-800'
      case 'ruled_out': return 'bg-red-100 text-red-800'
      case 'consultation': return 'bg-blue-100 text-blue-800'
      case 'follow_up': return 'bg-purple-100 text-purple-800'
      case 'emergency': return 'bg-red-100 text-red-800'
      case 'lab_work': return 'bg-amber-100 text-amber-800'
      default: return 'bg-gray-100 text-gray-800'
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

  const getDoctorName = (apt) => {
    if (apt.doctor_first_name) {
      return `Dr. ${apt.doctor_first_name} ${apt.doctor_last_name}`
    }
    return 'Doctor'
  }

  const getPrescribingDoctor = (rx) => {
    if (rx.doctor_first_name) {
      return `Dr. ${rx.doctor_first_name} ${rx.doctor_last_name}`
    }
    return 'Doctor'
  }

  const getDispensingStatus = (prescription) => {
    const dispensing = pharmacyDispensing.find(
      d => (d.prescription_id === prescription.id) || (d.prescription_id === prescription._id)
    )
    return dispensing
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  const statCards = [
    {
      title: 'Upcoming Appointments',
      value: stats.upcomingAppointments.toString(),
      icon: Calendar,
      color: 'bg-blue-500',
      description: appointments.length > 0 ? `Next: ${formatDate(appointments[0]?.appointment_date)}` : 'No upcoming appointments'
    },
    {
      title: 'Active Prescriptions',
      value: stats.activePrescriptions.toString(),
      icon: Pill,
      color: 'bg-blue-500',
      description: `${prescriptions.length} total prescriptions`
    },
    {
      title: 'Appointments',
      value: stats.totalRecords.toString(),
      icon: FileText,
      color: 'bg-blue-500',
      description: `Total appointments on record`
    },
    {
      title: 'Lab Results',
      value: stats.pendingLabResults.toString(),
      icon: TestTube,
      color: 'bg-blue-500',
      description: `${stats.pendingLabResults} pending result${stats.pendingLabResults !== 1 ? 's' : ''}`
    }
  ]

  const clinicInfo = {
    name: 'University of Gondar Student Clinic',
    address: 'College of Medicine and Health Sciences, University of Gondar',
    phone: '+251 581 110 204',
    emergency: '+251 581 110 205',
    email: 'clinic@uog.edu.et',
    hours: 'Monday - Friday: 8:00 AM - 5:00 PM',
    emergencyNote: '24/7 Emergency services available',
    services: ['General Consultation', 'Laboratory Tests', 'Pharmacy Services', 'Vital Signs Check', 'Vaccinations', 'Mental Health Support', 'Student Health Certificates']
  };

  const healthTips = [
    { icon: Droplets, title: 'Stay Hydrated', tip: 'Drink at least 8 glasses of water daily, especially during exam periods.', color: 'bg-blue-500' },
    { icon: Apple, title: 'Eat Balanced Meals', tip: 'Include fruits, vegetables, and proteins in your daily diet for better immunity.', color: 'bg-blue-500' },
    { icon: Moon, title: 'Get Enough Sleep', tip: 'Aim for 7-8 hours of sleep per night for optimal academic performance.', color: 'bg-blue-500' },
    { icon: Zap, title: 'Exercise Regularly', tip: 'At least 30 minutes of moderate exercise 3-5 times per week.', color: 'bg-blue-500' }
  ];

  const medicalSummary = {
    bloodGroup: patientInfo?.blood_group || 'Not recorded',
    allergies: patientInfo?.allergies || 'None recorded',
    chronicConditions: patientInfo?.chronic_conditions || 'None',
    lastCheckup: patientInfo?.last_checkup ? formatDate(patientInfo.last_checkup) : 'Not recorded',
    vaccinations: patientInfo?.vaccinations || 'Up to date'
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Patient Info Card */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center space-x-4">
          <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center">
            <User className="h-8 w-8 text-blue-600" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900">
              {patientInfo?.first_name} {patientInfo?.last_name}
            </h2>
            <p className="text-gray-500">
              MRN: {patientInfo?.mrn || 'N/A'}
              {patientInfo?.age ? ` \u2022 ${patientInfo.age} years` : ''}
              {patientInfo?.gender ? ` \u2022 ${patientInfo.gender}` : ''}
            </p>
            {patientInfo?.student_id && (
              <p className="text-sm text-gray-400">Student ID: {patientInfo.student_id}</p>
            )}
            {patientInfo?.campus && (
              <p className="text-sm text-gray-400">Campus: {patientInfo.campus} {patientInfo.department ? `- ${patientInfo.department}` : ''}</p>
            )}
          </div>
        </div>
      </div>

      {/* Clinic Information + Health Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Clinic Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{clinicInfo.name}</h3>
              <p className="text-sm text-gray-500">{clinicInfo.address}</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center space-x-2 text-gray-600">
              <Clock className="h-4 w-4 text-gray-400" />
              <span>{clinicInfo.hours}</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <span>{clinicInfo.emergencyNote}</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Phone className="h-4 w-4 text-gray-400" />
              <span>Phone: {clinicInfo.phone}</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Mail className="h-4 w-4 text-gray-400" />
              <span>Email: {clinicInfo.email}</span>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Available Services</p>
            <div className="flex flex-wrap gap-2">
              {clinicInfo.services.map((service) => (
                <span key={service} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-lg">
                  {service}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Medical Summary */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Shield className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Medical Summary</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Blood Group</span>
              <span className="text-sm font-medium text-gray-900">{medicalSummary.bloodGroup}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Known Allergies</span>
              <span className="text-sm font-medium text-gray-900">{medicalSummary.allergies}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Chronic Conditions</span>
              <span className="text-sm font-medium text-gray-900">{medicalSummary.chronicConditions}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Last Checkup</span>
              <span className="text-sm font-medium text-gray-900">{medicalSummary.lastCheckup}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Vaccinations</span>
              <span className="text-sm font-medium text-blue-600">{medicalSummary.vaccinations}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Health Tips */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Heart className="h-5 w-5 text-rose-500" />
            <h3 className="text-lg font-medium text-gray-900">Health Tips for Students</h3>
          </div>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {healthTips.map((tip, idx) => (
            <div key={idx} className="border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-lg ${tip.color} flex items-center justify-center mb-3`}>
                <tip.icon className="h-5 w-5 text-white" />
              </div>
              <h4 className="font-medium text-gray-900 mb-1">{tip.title}</h4>
              <p className="text-xs text-gray-500">{tip.tip}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div key={stat.title} className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Appointments */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Recent Appointments</h3>
          </div>
          <div className="p-6">
            {appointments.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No appointments found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.slice(0, 5).map((apt) => (
                  <div key={apt.id || apt._id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{getDoctorName(apt)}</p>
                        <p className="text-sm text-gray-500">
                          {formatDate(apt.appointment_date)} at {formatTime(apt.appointment_date)}
                        </p>
                        <p className="text-sm text-gray-500">{apt.reason || 'No reason specified'}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(apt.status)}`}>
                        {apt.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Prescriptions with Dispensing Status */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Active Prescriptions</h3>
          </div>
          <div className="p-6">
            {prescriptions.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                <Pill className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No prescriptions found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {prescriptions.slice(0, 5).map((rx) => {
                  const dispensing = getDispensingStatus(rx)
                  return (
                    <div key={rx.id || rx._id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-900">{rx.medication_name}</p>
                          <p className="text-sm text-gray-500">{rx.dosage} \u2022 {rx.frequency}</p>
                          <p className="text-sm text-gray-500">Duration: {rx.duration}</p>
                          <p className="text-xs text-gray-400">Prescribed by {getPrescribingDoctor(rx)}</p>
                          {dispensing && (
                            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                              <CheckCircle className="h-3 w-3" />
                              Dispensed: {dispensing.quantity_dispensed} units
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(rx.status)}`}>
                            {rx.status}
                          </span>
                          {dispensing && (
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(dispensing.status)}`}>
                              {dispensing.status}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Diagnoses */}
      {diagnoses.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Recent Diagnoses</h3>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {diagnoses.slice(0, 3).map((diag) => (
                <div key={diag.id || diag._id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">{diag.diagnosis_name}</p>
                      {diag.description && <p className="text-sm text-gray-500">{diag.description}</p>}
                      <p className="text-xs text-gray-400">
                        {diag.doctor_first_name ? `Dr. ${diag.doctor_first_name} ${diag.doctor_last_name}` : ''}
                        {diag.diagnosed_date ? ` \u2022 ${formatDate(diag.diagnosed_date)}` : ''}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(diag.type || diag.status)}`}>
                        {diag.type || diag.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Vital Signs */}
      {vitalSigns.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Recent Vital Signs</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {vitalSigns[0]?.blood_pressure_systolic && (
                <div className="p-3 bg-gray-50 rounded-lg text-center">
                  <Activity className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                  <p className="text-xs text-gray-500">Blood Pressure</p>
                  <p className="text-lg font-semibold text-gray-900">{vitalSigns[0].blood_pressure_systolic}/{vitalSigns[0].blood_pressure_diastolic}</p>
                  <p className="text-xs text-gray-400">mmHg</p>
                </div>
              )}
              {vitalSigns[0]?.heart_rate && (
                <div className="p-3 bg-gray-50 rounded-lg text-center">
                  <Heart className="h-5 w-5 mx-auto mb-1 text-red-500" />
                  <p className="text-xs text-gray-500">Heart Rate</p>
                  <p className="text-lg font-semibold text-gray-900">{vitalSigns[0].heart_rate}</p>
                  <p className="text-xs text-gray-400">bpm</p>
                </div>
              )}
              {vitalSigns[0]?.temperature && (
                <div className="p-3 bg-gray-50 rounded-lg text-center">
                  <Thermometer className="h-5 w-5 mx-auto mb-1 text-orange-500" />
                  <p className="text-xs text-gray-500">Temperature</p>
                  <p className="text-lg font-semibold text-gray-900">{vitalSigns[0].temperature}</p>
                  <p className="text-xs text-gray-400">C</p>
                </div>
              )}
              {vitalSigns[0]?.oxygen_saturation && (
                <div className="p-3 bg-gray-50 rounded-lg text-center">
                  <Droplets className="h-5 w-5 mx-auto mb-1 text-cyan-500" />
                  <p className="text-xs text-gray-500">O2 Saturation</p>
                  <p className="text-lg font-semibold text-gray-900">{vitalSigns[0].oxygen_saturation}</p>
                  <p className="text-xs text-gray-400">%</p>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-3 text-center">
              Recorded: {formatDate(vitalSigns[0]?.recorded_at)}
            </p>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <Activity className="h-4 w-4 text-white" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-xs text-gray-400">Last 24 hours</span>
            <button
              onClick={fetchActivities}
              disabled={activitiesLoading}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-200 disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 text-gray-400 ${activitiesLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        <div className="p-6">
          {activitiesLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 text-gray-300 animate-spin" />
            </div>
          ) : activities.length > 0 ? (
            <div className="space-y-3">
              {activities.map((activity, idx) => (
                <div key={idx} className="flex items-start space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors duration-200">
                  <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 truncate">{activity.action}</p>
                    <p className="text-xs text-gray-400">
                      {(() => {
                        const now = new Date()
                        const then = new Date(activity.timestamp)
                        const seconds = Math.floor((now - then) / 1000)
                        if (seconds < 60) return 'Just now'
                        const minutes = Math.floor(seconds / 60)
                        if (minutes < 60) return `${minutes} min${minutes > 1 ? 's' : ''} ago`
                        const hours = Math.floor(minutes / 60)
                        if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
                        return then.toLocaleDateString()
                      })()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (appointments.length === 0 && prescriptions.length === 0 && labResults.length === 0) ? (
            <div className="text-center py-6 text-gray-500">
              <Activity className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No recent activity</p>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.slice(0, 3).map((apt) => (
                <div key={`apt-${apt.id || apt._id}`} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                  <Calendar className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Appointment {apt.status === 'completed' ? 'completed' : 'scheduled'} with {getDoctorName(apt)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(apt.appointment_date)} \u2022 {apt.reason || 'General visit'}
                    </p>
                  </div>
                </div>
              ))}
              {prescriptions.slice(0, 2).map((rx) => (
                <div key={`rx-${rx.id || rx._id}`} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                  <Pill className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Prescription: {rx.medication_name} ({rx.dosage})
                    </p>
                    <p className="text-xs text-gray-500">
                      {rx.frequency} \u2022 Prescribed by {getPrescribingDoctor(rx)}
                    </p>
                  </div>
                </div>
              ))}
              {labResults.slice(0, 2).map((lab) => (
                <div key={`lab-${lab.id || lab._id}`} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                  <TestTube className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Lab Test: {lab.test_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Status: {lab.status} {lab.results ? `\u2022 ${lab.results}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderAppointments = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">All Appointments</h3>
        </div>
        <div className="p-6">
          {appointments.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No appointments found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map((apt) => (
                <div key={apt.id || apt._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-medium text-gray-900">{getDoctorName(apt)}</h4>
                        {apt.doctor_specialization && (
                          <span className="text-xs text-gray-500">{apt.doctor_specialization}</span>
                        )}
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(apt.status)}`}>
                          {apt.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {formatDate(apt.appointment_date)} at {formatTime(apt.appointment_date)}
                      </p>
                      <p className="text-sm text-gray-500">{apt.reason || 'No reason specified'}</p>
                      {apt.notes && (
                        <p className="text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded">{apt.notes}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderMedicalHistory = () => (
    <div className="space-y-6">
      {/* Diagnoses */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Diagnoses</h3>
        </div>
        <div className="p-6">
          {diagnoses.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <Stethoscope className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No diagnoses found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {diagnoses.map((diag) => (
                <div key={diag.id || diag._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-medium text-gray-900">{diag.diagnosis_name}</h4>
                        {diag.diagnosis_code && (
                          <span className="text-xs text-gray-500 font-mono">({diag.diagnosis_code})</span>
                        )}
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(diag.type || 'primary')}`}>
                          {diag.type || 'primary'}
                        </span>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(diag.status)}`}>
                          {diag.status}
                        </span>
                      </div>
                      {diag.description && (
                        <p className="text-sm text-gray-600 mt-2">{diag.description}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-2">
                        {diag.doctor_first_name ? `Diagnosed by Dr. ${diag.doctor_first_name} ${diag.doctor_last_name}` : ''}
                        {diag.diagnosed_date ? ` on ${formatDate(diag.diagnosed_date)}` : ''}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Medical Records */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Medical Records</h3>
        </div>
        <div className="p-6">
          {medicalRecords.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <FileText className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No medical records found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {medicalRecords.map((record) => (
                <div key={record.id || record._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-medium text-gray-900">
                          {record.record_type ? record.record_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Medical Record'}
                        </h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(record.record_type)}`}>
                          {record.record_type || 'consultation'}
                        </span>
                      </div>
                      {record.chief_complaint && (
                        <p className="text-sm text-gray-600 mt-2"><strong>Chief Complaint:</strong> {record.chief_complaint}</p>
                      )}
                      {record.assessment && (
                        <p className="text-sm text-gray-600 mt-1"><strong>Assessment:</strong> {record.assessment}</p>
                      )}
                      {record.plan && (
                        <p className="text-sm text-gray-600 mt-1"><strong>Plan:</strong> {record.plan}</p>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-gray-400">
                          {record.doctor_first_name ? `Dr. ${record.doctor_first_name} ${record.doctor_last_name}` : ''}
                          {record.doctor_specialization ? ` (${record.doctor_specialization})` : ''}
                        </p>
                        <button
                          onClick={() => setSelectedRecord(selectedRecord === record.id ? null : record.id)}
                          className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                        >
                          <Eye className="h-3 w-3" />
                          {selectedRecord === record.id ? 'Hide Details' : 'View Details'}
                        </button>
                      </div>
                      {selectedRecord === record.id && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg space-y-2 text-sm">
                          {record.history_of_present_illness && (
                            <div><strong>History of Present Illness:</strong> {record.history_of_present_illness}</div>
                          )}
                          {record.physical_examination && (
                            <div><strong>Physical Examination:</strong> {record.physical_examination}</div>
                          )}
                          {record.notes && (
                            <div><strong>Notes:</strong> {record.notes}</div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderPrescriptions = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Prescriptions</h3>
        </div>
        <div className="p-6">
          {prescriptions.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <Pill className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No prescriptions found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {prescriptions.map((rx) => {
                const dispensing = getDispensingStatus(rx)
                return (
                  <div key={rx.id || rx._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h4 className="font-medium text-gray-900">{rx.medication_name}</h4>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(rx.status)}`}>
                            {rx.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{rx.dosage} \u2022 {rx.frequency}</p>
                        <p className="text-sm text-gray-500">{rx.duration}</p>
                        <p className="text-sm text-gray-500">Prescribed by {getPrescribingDoctor(rx)}</p>
                        {rx.instructions && (
                          <p className="text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded">{rx.instructions}</p>
                        )}
                        {dispensing && (
                          <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                            <div className="flex items-center gap-2 mb-1">
                              <CheckCircle className="h-4 w-4 text-green-600" />
                              <span className="text-sm font-medium text-green-800">Dispensed by Pharmacy</span>
                            </div>
                            <div className="text-xs text-green-700 space-y-0.5">
                              <p>Quantity: {dispensing.quantity_dispensed} units</p>
                              {dispensing.batch_number && <p>Batch: {dispensing.batch_number}</p>}
                              {dispensing.pharmacist_first_name && (
                                <p>Pharmacist: {dispensing.pharmacist_first_name} {dispensing.pharmacist_last_name}</p>
                              )}
                              {dispensing.dispensed_date && <p>Date: {formatDate(dispensing.dispensed_date)}</p>}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderLabResults = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Lab Results</h3>
        </div>
        <div className="p-6">
          {labResults.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <TestTube className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No lab results found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {labResults.map((lab) => (
                <div key={lab.id || lab._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-medium text-gray-900">{lab.test_name}</h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(lab.status)}`}>
                          {lab.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {lab.test_type && `${lab.test_type} \u2022 `}
                        Ordered: {formatDate(lab.ordered_date)}
                      </p>
                      {lab.doctor_first_name && (
                        <p className="text-xs text-gray-400">Ordered by Dr. {lab.doctor_first_name} {lab.doctor_last_name}</p>
                      )}
                      {lab.results && (
                        <div className="mt-2 p-3 bg-green-50 rounded-lg border border-green-200">
                          <p className="text-sm text-gray-800"><strong>Results:</strong> {lab.results}</p>
                        </div>
                      )}
                      {lab.normal_range && (
                        <p className="text-xs text-gray-400 mt-1">Normal range: {lab.normal_range}</p>
                      )}
                      {lab.technician_first_name && (
                        <p className="text-xs text-gray-400 mt-1">
                          Tested by: {lab.technician_first_name} {lab.technician_last_name}
                        </p>
                      )}
                      {lab.completed_date && (
                        <p className="text-xs text-gray-400">Completed: {formatDate(lab.completed_date)}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderVitalSigns = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Vital Signs History</h3>
        </div>
        <div className="p-6">
          {vitalSigns.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <Activity className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No vital signs recorded</p>
            </div>
          ) : (
            <div className="space-y-4">
              {vitalSigns.map((vs, idx) => (
                <div key={vs.id || vs._id || idx} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {formatDate(vs.recorded_at)}
                      </p>
                      {vs.recorded_by_first_name && (
                        <p className="text-xs text-gray-400">
                          Recorded by: {vs.recorded_by_first_name} {vs.recorded_by_last_name}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {vs.blood_pressure_systolic && (
                      <div className="p-2 bg-gray-50 rounded text-center">
                        <p className="text-xs text-gray-500">Blood Pressure</p>
                        <p className="text-sm font-semibold">{vs.blood_pressure_systolic}/{vs.blood_pressure_diastolic}</p>
                      </div>
                    )}
                    {vs.heart_rate && (
                      <div className="p-2 bg-gray-50 rounded text-center">
                        <p className="text-xs text-gray-500">Heart Rate</p>
                        <p className="text-sm font-semibold">{vs.heart_rate} bpm</p>
                      </div>
                    )}
                    {vs.temperature && (
                      <div className="p-2 bg-gray-50 rounded text-center">
                        <p className="text-xs text-gray-500">Temperature</p>
                        <p className="text-sm font-semibold">{vs.temperature} C</p>
                      </div>
                    )}
                    {vs.oxygen_saturation && (
                      <div className="p-2 bg-gray-50 rounded text-center">
                        <p className="text-xs text-gray-500">O2 Saturation</p>
                        <p className="text-sm font-semibold">{vs.oxygen_saturation}%</p>
                      </div>
                    )}
                    {vs.respiratory_rate && (
                      <div className="p-2 bg-gray-50 rounded text-center">
                        <p className="text-xs text-gray-500">Respiratory Rate</p>
                        <p className="text-sm font-semibold">{vs.respiratory_rate}/min</p>
                      </div>
                    )}
                    {vs.weight && (
                      <div className="p-2 bg-gray-50 rounded text-center">
                        <p className="text-xs text-gray-500">Weight</p>
                        <p className="text-sm font-semibold">{vs.weight} kg</p>
                      </div>
                    )}
                    {vs.height && (
                      <div className="p-2 bg-gray-50 rounded text-center">
                        <p className="text-xs text-gray-500">Height</p>
                        <p className="text-sm font-semibold">{vs.height} cm</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Logo Header */}
      <div className="flex items-center justify-center py-4 bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3">
          <img src={logo} alt="MRS Logo" className="h-12 w-12 rounded-lg shadow-md" />
          <div>
            <h2 className="text-lg font-bold text-gray-900">Medical Record System</h2>
            <p className="text-xs text-gray-500">University of Gondar Student Clinic</p>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Patient Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome, {patientInfo?.first_name || user?.first_name}</p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200 overflow-x-auto">
          <nav className="flex space-x-8 px-6">
            {['overview', 'appointments', 'medical-history', 'prescriptions', 'lab-results', 'vital-signs'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab === 'medical-history' ? 'Medical History' : tab === 'lab-results' ? 'Lab Results' : tab === 'vital-signs' ? 'Vital Signs' : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'appointments' && renderAppointments()}
          {activeTab === 'medical-history' && renderMedicalHistory()}
          {activeTab === 'prescriptions' && renderPrescriptions()}
          {activeTab === 'lab-results' && renderLabResults()}
          {activeTab === 'vital-signs' && renderVitalSigns()}
        </div>
      </div>
    </div>
  )
}

export default PatientDashboardEnhanced
