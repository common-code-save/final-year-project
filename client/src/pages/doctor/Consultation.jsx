import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  User, Heart, Activity, FileText, Pill, TestTube, Stethoscope,
  Plus, Search, ChevronRight, X, CheckCircle, AlertCircle, Clock,
  Thermometer, Droplets, Wind, Save, ArrowLeft, Eye, ClipboardList,
  FlaskConical, Loader2, RefreshCw
} from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'

const Consultation = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()

  const [patients, setPatients] = useState([])
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [patientData, setPatientData] = useState(null)
  const [doctorId, setDoctorId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingPatient, setLoadingPatient] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeStep, setActiveStep] = useState('review')
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const [diagnosisForm, setDiagnosisForm] = useState({
    diagnosis_code: '',
    diagnosis_name: '',
    description: '',
    type: 'primary',
    status: 'active',
    notes: ''
  })

  const [labForm, setLabForm] = useState({
    test_name: '',
    test_type: '',
    description: ''
  })

  const [prescriptionForm, setPrescriptionForm] = useState({
    medication_name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: ''
  })

  const [recordForm, setRecordForm] = useState({
    record_type: 'consultation',
    chief_complaint: '',
    history_of_present_illness: '',
    physical_examination: '',
    assessment: '',
    plan: '',
    notes: ''
  })

  const testTypes = [
    'Blood Test', 'Urine Test', 'Stool Test', 'X-Ray', 'Ultrasound',
    'MRI', 'CT Scan', 'ECG', 'Biopsy', 'Culture', 'Serology', 'Other'
  ]

  const frequencies = [
    'Once daily', 'Twice daily', 'Three times daily', 'Four times daily',
    'Every 4 hours', 'Every 6 hours', 'Every 8 hours', 'Every 12 hours',
    'As needed', 'At bedtime', 'With meals', 'Before meals'
  ]

  const durations = [
    '3 days', '5 days', '7 days', '10 days', '14 days', '21 days', '30 days',
    '60 days', '90 days', '6 months', '1 year', 'Refill as needed'
  ]

  const steps = [
    { key: 'review', label: 'Review Patient', icon: Eye },
    { key: 'evaluate', label: 'Clinical Evaluation', icon: Stethoscope },
    { key: 'diagnose', label: 'Diagnosis', icon: ClipboardList },
    { key: 'lab', label: 'Lab Tests', icon: TestTube },
    { key: 'prescribe', label: 'Prescription', icon: Pill },
    { key: 'complete', label: 'Complete', icon: CheckCircle }
  ]

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [patientsRes, doctorRes] = await Promise.all([
        api.get('/patients'),
        api.get('/doctors/me').catch(() => null)
      ])

      if (patientsRes?.data) {
        const patientsList = Array.isArray(patientsRes.data.patients) ? patientsRes.data.patients
          : Array.isArray(patientsRes.data) ? patientsRes.data : []
        setPatients(patientsList)
      }

      if (doctorRes?.data?.doctor) {
        setDoctorId(doctorRes.data.doctor._id || doctorRes.data.doctor.id)
      }
    } catch (err) {
      console.error('Error fetching data:', err)
      setErrorMessage('Failed to load patients')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  useEffect(() => {
    const patientId = searchParams.get('patient')
    if (patientId && patients.length > 0) {
      const patient = patients.find(p => (p._id || p.id) === patientId)
      if (patient) {
        selectPatient(patient)
      }
    }
  }, [searchParams, patients])

  const selectPatient = async (patient) => {
    setSelectedPatient(patient)
    setActiveStep('review')
    setSuccessMessage('')
    setErrorMessage('')
    try {
      setLoadingPatient(true)
      const patientId = patient._id || patient.id
      const res = await api.get(`/patients/${patientId}/full-data`)
      if (res?.data) {
        setPatientData(res.data)
      }
    } catch (err) {
      console.error('Error fetching patient data:', err)
    } finally {
      setLoadingPatient(false)
    }
  }

  const filteredPatients = patients.filter(p => {
    const name = `${p.first_name || ''} ${p.last_name || ''}`.trim()
    const mrn = p.mrn || ''
    return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mrn.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const showSuccess = (msg) => {
    setSuccessMessage(msg)
    setErrorMessage('')
    setTimeout(() => setSuccessMessage(''), 4000)
  }

  const showError = (msg) => {
    setErrorMessage(msg)
    setTimeout(() => setErrorMessage(''), 4000)
  }

  const handleRecordDiagnosis = async (e) => {
    e.preventDefault()
    if (!diagnosisForm.diagnosis_name) {
      showError('Please enter a diagnosis name')
      return
    }
    try {
      const patientId = selectedPatient._id || selectedPatient.id
      await api.post('/diagnoses', {
        ...diagnosisForm,
        patient_id: patientId,
        doctor_id: doctorId
      })
      showSuccess('Diagnosis recorded successfully!')
      setDiagnosisForm({ diagnosis_code: '', diagnosis_name: '', description: '', type: 'primary', status: 'active', notes: '' })
      selectPatient(selectedPatient)
    } catch (err) {
      showError('Error recording diagnosis: ' + err.message)
    }
  }

  const handleOrderLabTest = async (e) => {
    e.preventDefault()
    if (!labForm.test_name) {
      showError('Please enter a test name')
      return
    }
    try {
      const patientId = selectedPatient._id || selectedPatient.id
      await api.post('/lab', {
        ...labForm,
        patient_id: patientId,
        doctor_id: doctorId
      })
      showSuccess('Lab test ordered successfully!')
      setLabForm({ test_name: '', test_type: '', description: '' })
      selectPatient(selectedPatient)
    } catch (err) {
      showError('Error ordering lab test: ' + err.message)
    }
  }

  const handleCreatePrescription = async (e) => {
    e.preventDefault()
    if (!prescriptionForm.medication_name || !prescriptionForm.dosage || !prescriptionForm.frequency || !prescriptionForm.duration) {
      showError('Please fill in all required prescription fields')
      return
    }
    try {
      const patientId = selectedPatient._id || selectedPatient.id
      await api.post('/prescriptions', {
        ...prescriptionForm,
        patient_id: patientId,
        doctor_id: doctorId
      })
      showSuccess('Prescription created and sent to pharmacy!')
      setPrescriptionForm({ medication_name: '', dosage: '', frequency: '', duration: '', instructions: '' })
      selectPatient(selectedPatient)
    } catch (err) {
      showError('Error creating prescription: ' + err.message)
    }
  }

  const handleSaveRecord = async (e) => {
    e.preventDefault()
    if (!recordForm.chief_complaint) {
      showError('Please enter the chief complaint')
      return
    }
    try {
      const patientId = selectedPatient._id || selectedPatient.id
      await api.post('/medical-records', {
        ...recordForm,
        patient_id: patientId,
        doctor_id: doctorId
      })
      showSuccess('Medical record saved successfully!')
      setRecordForm({ record_type: 'consultation', chief_complaint: '', history_of_present_illness: '', physical_examination: '', assessment: '', plan: '', notes: '' })
      selectPatient(selectedPatient)
    } catch (err) {
      showError('Error saving medical record: ' + err.message)
    }
  }

  const handleCompleteConsultation = async () => {
    try {
      if (selectedPatient.appointment_id || selectedPatient._appointment_id) {
        const aptId = selectedPatient.appointment_id || selectedPatient._appointment_id
        await api.put(`/appointments/${aptId}`, { status: 'completed' })
      }
      showSuccess('Consultation completed! Patient status updated.')
      setActiveStep('complete')
    } catch (err) {
      showSuccess('Consultation workflow completed!')
      setActiveStep('complete')
    }
  }

  const closePatient = () => {
    setSelectedPatient(null)
    setPatientData(null)
    setActiveStep('review')
    setDiagnosisForm({ diagnosis_code: '', diagnosis_name: '', description: '', type: 'primary', status: 'active', notes: '' })
    setLabForm({ test_name: '', test_type: '', description: '' })
    setPrescriptionForm({ medication_name: '', dosage: '', frequency: '', duration: '', instructions: '' })
    setRecordForm({ record_type: 'consultation', chief_complaint: '', history_of_present_illness: '', physical_examination: '', assessment: '', plan: '', notes: '' })
  }

  const getInitials = (p) => {
    const name = `${p.first_name || ''} ${p.last_name || ''}`.trim()
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  const vitalSigns = patientData?.vital_signs || []
  const records = patientData?.medical_records || []
  const diagnoses = patientData?.diagnoses || []
  const prescriptions = patientData?.prescriptions || []
  const labResults = patientData?.lab_tests || []

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Loading Consultation Module...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Patient Consultation</h1>
          <p className="text-sm text-gray-500">Select a patient and conduct clinical evaluation, diagnosis, and treatment</p>
        </div>
        {selectedPatient && (
          <button onClick={closePatient} className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Patient List
          </button>
        )}
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span className="font-medium">{errorMessage}</span>
        </div>
      )}

      {!selectedPatient ? (
        <>
          {/* Patient Selection */}
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search patients by name or MRN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2.5 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPatients.map((patient) => {
              const patientId = patient._id || patient.id
              return (
                <div
                  key={patientId}
                  onClick={() => selectPatient(patient)}
                  className="bg-white border border-gray-200 rounded-xl p-5 cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all duration-200"
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
                      <span className="text-blue-600 font-bold text-sm">{getInitials(patient)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{patient.first_name} {patient.last_name}</p>
                      <p className="text-xs text-gray-500">{patient.mrn || 'No MRN'} | {patient.age || 'N/A'} yrs | {patient.gender || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-500 text-xs">Student ID</p>
                      <p className="font-medium text-gray-900">{patient.student_id || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Campus</p>
                      <p className="font-medium text-gray-900">{patient.campus || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-gray-100 flex justify-end">
                    <span className="text-blue-600 text-sm font-medium flex items-center">
                      Start Consultation <ChevronRight className="h-4 w-4 ml-1" />
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          {filteredPatients.length === 0 && (
            <div className="bg-white rounded-xl p-12 text-center">
              <User className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No patients found</p>
            </div>
          )}
        </>
      ) : (
        <>
          {/* Patient Info Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="h-14 w-14 rounded-xl bg-white/20 flex items-center justify-center text-lg font-bold">
                  {getInitials(selectedPatient)}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{selectedPatient.first_name} {selectedPatient.last_name}</h2>
                  <p className="text-blue-100 text-sm">
                    {selectedPatient.mrn || 'No MRN'} | {selectedPatient.age || 'N/A'} yrs | {selectedPatient.gender || 'N/A'} | {selectedPatient.student_id || 'N/A'}
                  </p>
                </div>
              </div>
              <div className="text-right text-sm">
                <p className="text-blue-100">Campus: {selectedPatient.campus || 'N/A'}</p>
                <p className="text-blue-100">Phone: {selectedPatient.phone || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Consultation Steps */}
          <div className="bg-white shadow rounded-lg">
            <div className="border-b border-gray-200 overflow-x-auto">
              <nav className="flex space-x-1 px-4">
                {steps.map((step) => {
                  const StepIcon = step.icon
                  const isActive = activeStep === step.key
                  const stepIdx = steps.findIndex(s => s.key === step.key)
                  const currentIdx = steps.findIndex(s => s.key === activeStep)
                  const isCompleted = stepIdx < currentIdx
                  return (
                    <button
                      key={step.key}
                      onClick={() => setActiveStep(step.key)}
                      className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                        isActive
                          ? 'border-blue-500 text-blue-600'
                          : isCompleted
                          ? 'border-green-500 text-green-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <StepIcon className="h-4 w-4" />
                      <span>{step.label}</span>
                      {isCompleted && <CheckCircle className="h-3 w-3 text-green-500" />}
                    </button>
                  )
                })}
              </nav>
            </div>

            <div className="p-6">
              {/* Step 1: Review Patient */}
              {activeStep === 'review' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900">Patient Review</h3>

                  {loadingPatient ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                    </div>
                  ) : (
                    <>
                      {/* Personal Info */}
                      <div className="bg-gray-50 rounded-lg p-5">
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                          <User className="h-4 w-4 mr-2 text-blue-600" /> Personal Information
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          {[
                            ['MRN', selectedPatient.mrn],
                            ['Age', selectedPatient.age ? `${selectedPatient.age} years` : 'N/A'],
                            ['Gender', selectedPatient.gender],
                            ['Student ID', selectedPatient.student_id || 'N/A'],
                            ['Campus', selectedPatient.campus || 'N/A'],
                            ['Department', selectedPatient.department || 'N/A'],
                            ['Phone', selectedPatient.phone || 'N/A'],
                            ['Email', selectedPatient.email || 'N/A']
                          ].map(([label, value], i) => (
                            <div key={i}>
                              <p className="text-gray-500 text-xs">{label}</p>
                              <p className="font-medium text-gray-900">{value}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Latest Vital Signs */}
                      {vitalSigns.length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-5">
                          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                            <Activity className="h-4 w-4 mr-2 text-blue-600" /> Latest Vital Signs
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {vitalSigns[0]?.blood_pressure_systolic && (
                              <div className="bg-white rounded-lg p-3 border">
                                <div className="flex items-center space-x-2 mb-1">
                                  <Heart className="h-4 w-4 text-red-500" />
                                  <span className="text-xs text-gray-500">Blood Pressure</span>
                                </div>
                                <p className="text-lg font-semibold text-gray-900">{vitalSigns[0].blood_pressure_systolic}/{vitalSigns[0].blood_pressure_diastolic}</p>
                                <p className="text-xs text-gray-400">mmHg</p>
                              </div>
                            )}
                            {vitalSigns[0]?.heart_rate && (
                              <div className="bg-white rounded-lg p-3 border">
                                <div className="flex items-center space-x-2 mb-1">
                                  <Heart className="h-4 w-4 text-pink-500" />
                                  <span className="text-xs text-gray-500">Heart Rate</span>
                                </div>
                                <p className="text-lg font-semibold text-gray-900">{vitalSigns[0].heart_rate}</p>
                                <p className="text-xs text-gray-400">bpm</p>
                              </div>
                            )}
                            {vitalSigns[0]?.temperature && (
                              <div className="bg-white rounded-lg p-3 border">
                                <div className="flex items-center space-x-2 mb-1">
                                  <Thermometer className="h-4 w-4 text-orange-500" />
                                  <span className="text-xs text-gray-500">Temperature</span>
                                </div>
                                <p className="text-lg font-semibold text-gray-900">{vitalSigns[0].temperature}</p>
                                <p className="text-xs text-gray-400">C</p>
                              </div>
                            )}
                            {vitalSigns[0]?.oxygen_saturation && (
                              <div className="bg-white rounded-lg p-3 border">
                                <div className="flex items-center space-x-2 mb-1">
                                  <Wind className="h-4 w-4 text-blue-500" />
                                  <span className="text-xs text-gray-500">SpO2</span>
                                </div>
                                <p className="text-lg font-semibold text-gray-900">{vitalSigns[0].oxygen_saturation}</p>
                                <p className="text-xs text-gray-400">%</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Recent Diagnoses */}
                      {diagnoses.length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-5">
                          <h4 className="font-semibold text-gray-900 mb-3">Recent Diagnoses</h4>
                          <div className="space-y-2">
                            {diagnoses.slice(0, 3).map((diag, i) => (
                              <div key={diag.id || diag._id || i} className="bg-white rounded-lg p-3 border flex justify-between items-center">
                                <div>
                                  <p className="font-medium text-gray-900">{diag.diagnosis_name}</p>
                                  <p className="text-xs text-gray-500">{formatDate(diag.diagnosed_date)}</p>
                                </div>
                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${diag.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                  {diag.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Recent Prescriptions */}
                      {prescriptions.length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-5">
                          <h4 className="font-semibold text-gray-900 mb-3">Active Prescriptions</h4>
                          <div className="space-y-2">
                            {prescriptions.filter(p => p.status === 'active').slice(0, 3).map((rx, i) => (
                              <div key={rx.id || rx._id || i} className="bg-white rounded-lg p-3 border">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="font-medium text-gray-900">{rx.medication_name}</p>
                                    <p className="text-xs text-gray-500">{rx.dosage} | {rx.frequency} | {rx.duration}</p>
                                  </div>
                                  <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-800">{rx.status}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex justify-end">
                        <button onClick={() => setActiveStep('evaluate')} className="flex items-center px-5 py-2.5 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                          Proceed to Evaluation <ChevronRight className="h-4 w-4 ml-1" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Step 2: Clinical Evaluation (SOAP Notes) */}
              {activeStep === 'evaluate' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900">Clinical Evaluation - SOAP Notes</h3>
                  <form onSubmit={handleSaveRecord} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Record Type</label>
                        <select value={recordForm.record_type}
                          onChange={(e) => setRecordForm({ ...recordForm, record_type: e.target.value })}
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
                      <textarea value={recordForm.chief_complaint}
                        onChange={(e) => setRecordForm({ ...recordForm, chief_complaint: e.target.value })}
                        rows={2} required
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Patient's main complaint and history of present illness" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">H - History of Present Illness</label>
                      <textarea value={recordForm.history_of_present_illness}
                        onChange={(e) => setRecordForm({ ...recordForm, history_of_present_illness: e.target.value })}
                        rows={3}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Detailed history of the presenting complaint" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">O - Objective (Physical Examination)</label>
                      <textarea value={recordForm.physical_examination}
                        onChange={(e) => setRecordForm({ ...recordForm, physical_examination: e.target.value })}
                        rows={3}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Physical examination findings" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">A - Assessment</label>
                      <textarea value={recordForm.assessment}
                        onChange={(e) => setRecordForm({ ...recordForm, assessment: e.target.value })}
                        rows={2}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Clinical assessment" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">P - Plan</label>
                      <textarea value={recordForm.plan}
                        onChange={(e) => setRecordForm({ ...recordForm, plan: e.target.value })}
                        rows={2}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Treatment plan, prescriptions, follow-up instructions" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Additional Notes</label>
                      <textarea value={recordForm.notes}
                        onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })}
                        rows={2}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Any additional notes" />
                    </div>
                    <div className="flex justify-between pt-4 border-t">
                      <button type="button" onClick={() => setActiveStep('review')} className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                        Back
                      </button>
                      <div className="flex space-x-3">
                        <button type="submit" className="flex items-center px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700">
                          <Save className="h-4 w-4 mr-2" /> Save & Continue
                        </button>
                        <button type="button" onClick={() => setActiveStep('diagnose')} className="px-4 py-2 text-sm text-blue-600 border border-blue-300 rounded-md hover:bg-blue-50">
                          Skip to Diagnosis
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* Step 3: Diagnosis */}
              {activeStep === 'diagnose' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900">Record Diagnosis</h3>

                  {/* Existing Diagnoses */}
                  {diagnoses.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Previous Diagnoses</h4>
                      <div className="space-y-2">
                        {diagnoses.slice(0, 3).map((diag, i) => (
                          <div key={diag.id || diag._id || i} className="bg-white rounded p-2 border text-sm flex justify-between">
                            <span>{diag.diagnosis_name}</span>
                            <span className={`px-2 py-0.5 text-xs rounded-full ${diag.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                              {diag.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleRecordDiagnosis} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Diagnosis Name *</label>
                        <input type="text" required value={diagnosisForm.diagnosis_name}
                          onChange={(e) => setDiagnosisForm({ ...diagnosisForm, diagnosis_name: e.target.value })}
                          placeholder="e.g., Upper Respiratory Infection"
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Diagnosis Code</label>
                        <input type="text" value={diagnosisForm.diagnosis_code}
                          onChange={(e) => setDiagnosisForm({ ...diagnosisForm, diagnosis_code: e.target.value })}
                          placeholder="e.g., J06.9"
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Type</label>
                        <select value={diagnosisForm.type}
                          onChange={(e) => setDiagnosisForm({ ...diagnosisForm, type: e.target.value })}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                          <option value="primary">Primary</option>
                          <option value="secondary">Secondary</option>
                          <option value="differential">Differential</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Status</label>
                        <select value={diagnosisForm.status}
                          onChange={(e) => setDiagnosisForm({ ...diagnosisForm, status: e.target.value })}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                          <option value="active">Active</option>
                          <option value="resolved">Resolved</option>
                          <option value="chronic">Chronic</option>
                          <option value="ruled_out">Ruled Out</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Description</label>
                      <textarea value={diagnosisForm.description}
                        onChange={(e) => setDiagnosisForm({ ...diagnosisForm, description: e.target.value })}
                        rows={2}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Clinical description of the diagnosis" />
                    </div>
                    <div className="flex justify-between pt-4 border-t">
                      <button type="button" onClick={() => setActiveStep('evaluate')} className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                        Back
                      </button>
                      <div className="flex space-x-3">
                        <button type="submit" className="flex items-center px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700">
                          <Save className="h-4 w-4 mr-2" /> Record Diagnosis
                        </button>
                        <button type="button" onClick={() => setActiveStep('lab')} className="px-4 py-2 text-sm text-blue-600 border border-blue-300 rounded-md hover:bg-blue-50">
                          Next: Lab Tests
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* Step 4: Lab Tests */}
              {activeStep === 'lab' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900">Order Lab Tests</h3>

                  {/* Existing Lab Results */}
                  {labResults.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Lab Test History</h4>
                      <div className="space-y-2">
                        {labResults.slice(0, 5).map((lab, i) => (
                          <div key={lab.id || lab._id || i} className="bg-white rounded p-3 border">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium text-gray-900 text-sm">{lab.test_name}</p>
                                <p className="text-xs text-gray-500">{formatDate(lab.ordered_date)} | {lab.test_type}</p>
                                {lab.results && <p className="text-xs text-green-700 mt-1">Results: {lab.results}</p>}
                              </div>
                              <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${lab.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                                {lab.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleOrderLabTest} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Test Name *</label>
                        <input type="text" required value={labForm.test_name}
                          onChange={(e) => setLabForm({ ...labForm, test_name: e.target.value })}
                          placeholder="e.g., Complete Blood Count"
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Test Type</label>
                        <select value={labForm.test_type}
                          onChange={(e) => setLabForm({ ...labForm, test_type: e.target.value })}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                          <option value="">Select Type</option>
                          {testTypes.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Description</label>
                      <textarea value={labForm.description}
                        onChange={(e) => setLabForm({ ...labForm, description: e.target.value })}
                        rows={2}
                        placeholder="Additional details about the test"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div className="flex justify-between pt-4 border-t">
                      <button type="button" onClick={() => setActiveStep('diagnose')} className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                        Back
                      </button>
                      <div className="flex space-x-3">
                        <button type="submit" className="flex items-center px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700">
                          <TestTube className="h-4 w-4 mr-2" /> Order Test
                        </button>
                        <button type="button" onClick={() => setActiveStep('prescribe')} className="px-4 py-2 text-sm text-blue-600 border border-blue-300 rounded-md hover:bg-blue-50">
                          Next: Prescription
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* Step 5: Prescription */}
              {activeStep === 'prescribe' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900">Prescribe Medication</h3>

                  {/* Active Prescriptions */}
                  {prescriptions.filter(p => p.status === 'active').length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Active Prescriptions</h4>
                      <div className="space-y-2">
                        {prescriptions.filter(p => p.status === 'active').map((rx, i) => (
                          <div key={rx.id || rx._id || i} className="bg-white rounded p-3 border text-sm">
                            <div className="flex justify-between">
                              <span className="font-medium text-gray-900">{rx.medication_name}</span>
                              <span className="text-gray-500">{rx.dosage}</span>
                            </div>
                            <p className="text-xs text-gray-500">{rx.frequency} | {rx.duration}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleCreatePrescription} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Medication *</label>
                        <input type="text" required value={prescriptionForm.medication_name}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, medication_name: e.target.value })}
                          placeholder="e.g., Metformin"
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Dosage *</label>
                        <input type="text" required value={prescriptionForm.dosage}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, dosage: e.target.value })}
                          placeholder="e.g., 500mg"
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Frequency *</label>
                        <select required value={prescriptionForm.frequency}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, frequency: e.target.value })}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                          <option value="">Select Frequency</option>
                          {frequencies.map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Duration *</label>
                        <select required value={prescriptionForm.duration}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, duration: e.target.value })}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                          <option value="">Select Duration</option>
                          {durations.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Instructions</label>
                      <textarea value={prescriptionForm.instructions}
                        onChange={(e) => setPrescriptionForm({ ...prescriptionForm, instructions: e.target.value })}
                        rows={2}
                        placeholder="Special instructions for the patient"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div className="flex justify-between pt-4 border-t">
                      <button type="button" onClick={() => setActiveStep('lab')} className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                        Back
                      </button>
                      <div className="flex space-x-3">
                        <button type="submit" className="flex items-center px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700">
                          <Pill className="h-4 w-4 mr-2" /> Create Prescription
                        </button>
                        <button type="button" onClick={handleCompleteConsultation} className="flex items-center px-4 py-2 text-sm text-white bg-green-600 rounded-md hover:bg-green-700">
                          <CheckCircle className="h-4 w-4 mr-2" /> Complete Consultation
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* Step 6: Complete */}
              {activeStep === 'complete' && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Consultation Completed</h3>
                  <p className="text-gray-500 mb-6">
                    All clinical actions for {selectedPatient.first_name} {selectedPatient.last_name} have been recorded.
                  </p>
                  <div className="flex justify-center space-x-3">
                    <button onClick={closePatient} className="px-5 py-2.5 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                      Select Another Patient
                    </button>
                    <button onClick={() => navigate('/dashboard')} className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
                      Back to Dashboard
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Consultation
