import React, { useState, useEffect } from 'react'
import { User, Search, TestTube, Eye, Download, AlertCircle, RefreshCw, FileText } from 'lucide-react'
import { api } from '../../services/api'
import toast from 'react-hot-toast'

const PatientTests = () => {
  const [patients, setPatients] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [testHistory, setTestHistory] = useState([])
  const [loadingPatients, setLoadingPatients] = useState(false)
  const [loadingTests, setLoadingTests] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPatients()
  }, [])

  useEffect(() => {
    if (searchTerm.length >= 2) {
      const timer = setTimeout(() => fetchPatients(), 300)
      return () => clearTimeout(timer)
    } else if (searchTerm.length === 0) {
      fetchPatients()
    }
  }, [searchTerm])

  useEffect(() => {
    if (selectedPatient) {
      fetchPatientTests(selectedPatient._id || selectedPatient.id)
    }
  }, [selectedPatient])

  const fetchPatients = async () => {
    try {
      setLoadingPatients(true)
      setError('')
      const result = await api.get('/patients', { params: { search: searchTerm, limit: 20 } })
      if (result?.success && result?.data) {
        setPatients(result.data)
      } else if (Array.isArray(result?.data)) {
        setPatients(result.data)
      }
    } catch (err) {
      console.error('Error fetching patients:', err)
      setError('Failed to load patients')
    } finally {
      setLoadingPatients(false)
    }
  }

  const fetchPatientTests = async (patientId) => {
    try {
      setLoadingTests(true)
      const result = await api.get(`/lab/patient/${patientId}`, { params: { limit: 50 } })
      if (result?.data?.labTests) {
        setTestHistory(result.data.labTests)
      } else if (Array.isArray(result?.data)) {
        setTestHistory(result.data)
      } else {
        setTestHistory([])
      }
    } catch (err) {
      console.error('Error fetching patient tests:', err)
      toast.error('Failed to load test history')
      setTestHistory([])
    } finally {
      setLoadingTests(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'ordered': return 'bg-yellow-100 text-yellow-800'
      case 'sample_collected': return 'bg-blue-100 text-blue-800'
      case 'processing': return 'bg-purple-100 text-purple-800'
      case 'completed': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPatientDisplayName = (patient) => {
    if (patient.first_name) {
      return `${patient.first_name} ${patient.last_name || ''}`.trim()
    }
    if (patient.user_id?.first_name) {
      return `${patient.user_id.first_name} ${patient.user_id.last_name || ''}`.trim()
    }
    return 'Unknown'
  }

  const getDoctorName = (test) => {
    if (test.doctor_id?.user_id) {
      return `Dr. ${test.doctor_id.user_id.first_name || ''} ${test.doctor_id.user_id.last_name || ''}`.trim()
    }
    return 'Unknown Doctor'
  }

  const completedCount = testHistory.filter(t => t.status === 'completed').length
  const pendingCount = testHistory.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Patient Tests</h1>
          <p className="text-sm text-gray-500">Search students and view their lab test history</p>
        </div>
        <button onClick={fetchPatients}
          className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
          <RefreshCw className={`h-4 w-4 mr-2 ${loadingPatients ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
          <p className="text-sm font-medium text-red-800">{error}</p>
        </div>
      )}

      <div className="bg-white p-4 rounded-lg shadow">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search students by name, MRN, or student ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Students</h3>
          </div>
          <div className="p-4 space-y-2 max-h-[600px] overflow-y-auto">
            {loadingPatients ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-sm text-gray-500">Searching...</p>
              </div>
            ) : patients.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <User className="h-10 w-10 mx-auto text-gray-300 mb-2" />
                <p className="text-sm">No students found</p>
              </div>
            ) : (
              patients.map((patient) => (
                <div
                  key={patient._id || patient.id}
                  onClick={() => setSelectedPatient(patient)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedPatient?._id === (patient._id || patient.id)
                      ? 'border-amber-500 bg-amber-50'
                      : 'border-gray-200 hover:border-amber-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                      <User className="h-5 w-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{getPatientDisplayName(patient)}</p>
                      <p className="text-sm text-gray-500">
                        {patient.mrn || 'No MRN'}
                        {patient.student_id ? ` • ${patient.student_id}` : ''}
                        {patient.gender ? ` • ${patient.gender}` : ''}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              {selectedPatient ? `Test History - ${getPatientDisplayName(selectedPatient)}` : 'Select a Student'}
            </h3>
          </div>
          <div className="p-6">
            {selectedPatient ? (
              loadingTests ? (
                <div className="text-center py-12">
                  <div className="w-10 h-10 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-500">Loading test history...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg text-center">
                    <div>
                      <p className="text-2xl font-bold text-amber-600">{testHistory.length}</p>
                      <p className="text-xs text-gray-500">Total Tests</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-green-600">{completedCount}</p>
                      <p className="text-xs text-gray-500">Completed</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
                      <p className="text-xs text-gray-500">Pending</p>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3 text-sm">
                    <div className="grid grid-cols-2 gap-2">
                      <p><strong>Name:</strong> {getPatientDisplayName(selectedPatient)}</p>
                      <p><strong>MRN:</strong> {selectedPatient.mrn || 'N/A'}</p>
                      {selectedPatient.student_id && <p><strong>Student ID:</strong> {selectedPatient.student_id}</p>}
                      {selectedPatient.gender && <p><strong>Gender:</strong> {selectedPatient.gender}</p>}
                      {selectedPatient.department && <p><strong>Department:</strong> {selectedPatient.department}</p>}
                      {selectedPatient.campus && <p><strong>Campus:</strong> {selectedPatient.campus}</p>}
                    </div>
                  </div>

                  {testHistory.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="h-10 w-10 mx-auto text-gray-300 mb-2" />
                      <p>No lab tests found for this student</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {testHistory.map((test) => (
                        <div key={test._id || test.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <h4 className="font-medium text-gray-900">{test.test_name}</h4>
                                <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusColor(test.status)}`}>
                                  {test.status?.replace('_', ' ')}
                                </span>
                              </div>
                              <p className="text-sm text-gray-500 mt-1">
                                {test.ordered_date ? new Date(test.ordered_date).toLocaleDateString() : 'N/A'} 
                                {test.test_type ? ` • ${test.test_type}` : ''}
                                {` • ${getDoctorName(test)}`}
                              </p>
                              {test.status === 'completed' && test.results && (
                                <div className="mt-2 p-2 bg-green-50 rounded text-sm">
                                  <p className="font-medium text-green-800">Results:</p>
                                  <p className="text-green-700">{test.results}</p>
                                  {test.normal_range && (
                                    <p className="text-xs text-green-600 mt-1">Normal Range: {test.normal_range}</p>
                                  )}
                                </div>
                              )}
                              {test.completed_date && (
                                <p className="text-xs text-gray-400 mt-1">
                                  Completed: {new Date(test.completed_date).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                            <div className="flex space-x-2">
                              <button className="text-amber-600 hover:text-amber-800" title="View Details">
                                <Eye className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            ) : (
              <div className="text-center py-12 text-gray-500">
                <TestTube className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p>Select a student to view their test history</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PatientTests
