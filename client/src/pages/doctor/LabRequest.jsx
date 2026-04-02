import React, { useState, useEffect, useRef } from 'react'
import {
  TestTube,
  Plus,
  Search,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  FileText,
  Send,
  X,
  ChevronDown,
  Stethoscope,
  ClipboardList
} from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'

const LabRequest = () => {
  const { user } = useAuth()
  const patientDropdownRef = useRef(null)
  const [labTests, setLabTests] = useState([])
  const [patients, setPatients] = useState([])
  const [doctorId, setDoctorId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [viewingTest, setViewingTest] = useState(null)
  const [patientSearch, setPatientSearch] = useState('')
  const [showPatientDropdown, setShowPatientDropdown] = useState(false)

  const [form, setForm] = useState({
    patient_id: '',
    test_name: '',
    test_type: '',
    description: ''
  })

  const testTypeOptions = [
    { value: 'Blood Test', label: 'Blood Test', tests: ['Complete Blood Count (CBC)', 'Blood Glucose', 'Lipid Panel', 'Liver Function Test', 'Kidney Function Test', 'Thyroid Panel', 'HbA1c', 'Blood Culture'] },
    { value: 'Urine Test', label: 'Urine Test', tests: ['Urinalysis', 'Urine Culture', 'Urine Protein', 'Urine Pregnancy Test'] },
    { value: 'Stool Test', label: 'Stool Test', tests: ['Stool Routine', 'Stool Culture', 'Occult Blood Test'] },
    { value: 'Imaging', label: 'Imaging', tests: ['X-Ray', 'Ultrasound', 'CT Scan', 'MRI'] },
    { value: 'Microbiology', label: 'Microbiology', tests: ['Wound Culture', 'Throat Swab', 'Sputum Culture'] },
    { value: 'Serology', label: 'Serology', tests: ['HIV Test', 'Hepatitis Panel', 'Dengue NS1', 'Malaria Parasite', 'Widal Test'] },
    { value: 'Other', label: 'Other', tests: [] }
  ]

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (patientDropdownRef.current && !patientDropdownRef.current.contains(event.target)) {
        setShowPatientDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const fetchData = async () => {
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
        const docId = doctorRes.data.doctor._id || doctorRes.data.doctor.id
        setDoctorId(docId)

        // Fetch lab tests filtered by this doctor
        const labRes = await api.get('/lab', { params: { limit: 50, doctor_id: docId } })
        if (labRes?.data) {
          const tests = labRes.data.labTests || labRes.data.data?.labTests || []
          setLabTests(tests)
        }
      } else {
        // Fallback: fetch all lab tests
        const labRes = await api.get('/lab', { params: { limit: 50 } })
        if (labRes?.data) {
          const tests = labRes.data.labTests || labRes.data.data?.labTests || []
          setLabTests(tests)
        }
      }
    } catch (err) {
      console.error('Error fetching data:', err)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.patient_id || !form.test_name) {
      toast.error('Please fill in all required fields')
      return
    }
    if (!doctorId) {
      toast.error('Doctor ID not found. Please refresh the page.')
      return
    }

    try {
      setSubmitting(true)
      await api.post('/lab', {
        patient_id: form.patient_id,
        doctor_id: doctorId,
        test_name: form.test_name,
        test_type: form.test_type,
        description: form.description
      })
      toast.success('Lab request submitted successfully')
      setShowForm(false)
      setForm({ patient_id: '', test_name: '', test_type: '', description: '' })
      setPatientSearch('')
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit lab request')
    } finally {
      setSubmitting(false)
    }
  }

  const getPatientName = (test) => {
    if (test.patient_id?.user_id) {
      return `${test.patient_id.user_id.first_name || ''} ${test.patient_id.user_id.last_name || ''}`.trim()
    }
    if (test.patient_id?.first_name) {
      return `${test.patient_id.first_name} ${test.patient_id.last_name || ''}`.trim()
    }
    if (test.patient_first_name) {
      return `${test.patient_first_name} ${test.patient_last_name || ''}`.trim()
    }
    return 'Unknown Patient'
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      })
    } catch {
      return dateStr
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'ordered': return <Clock className="h-4 w-4" />
      case 'sample_collected': return <AlertCircle className="h-4 w-4" />
      case 'processing': return <RefreshCw className="h-4 w-4 animate-spin" />
      case 'completed': return <CheckCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  const filteredTests = labTests.filter(test => {
    const patientName = getPatientName(test).toLowerCase()
    const testName = (test.test_name || '').toLowerCase()
    const matchesSearch = !searchTerm || patientName.includes(searchTerm.toLowerCase()) || testName.includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || test.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const selectedTestType = testTypeOptions.find(t => t.value === form.test_type)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Loading Lab Requests...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Lab Requests</h1>
          <p className="text-sm text-gray-500">Order and manage laboratory tests for your patients</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchData}
            className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Lab Request
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: labTests.length, icon: TestTube, color: 'bg-blue-500' },
          { label: 'Pending', value: labTests.filter(t => t.status === 'ordered').length, icon: Clock, color: 'bg-yellow-500' },
          { label: 'In Progress', value: labTests.filter(t => ['sample_collected', 'processing'].includes(t.status)).length, icon: RefreshCw, color: 'bg-purple-500' },
          { label: 'Completed', value: labTests.filter(t => t.status === 'completed').length, icon: CheckCircle, color: 'bg-green-500' }
        ].map((stat) => (
          <div key={stat.label} className="bg-white shadow rounded-lg p-4">
            <div className="flex items-center">
              <div className={`p-2.5 rounded-lg ${stat.color}`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                <p className="text-xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-4 bg-white p-4 rounded-lg shadow">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by patient or test name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
        >
          <option value="all">All Status</option>
          <option value="ordered">Ordered</option>
          <option value="sample_collected">Sample Collected</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Lab Requests Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Lab Requests ({filteredTests.length})
          </h3>
        </div>
        {filteredTests.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <ClipboardList className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500">No lab requests found</p>
            <button
              onClick={() => setShowForm(true)}
              className="mt-3 text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              Create your first lab request
            </button>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Test</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Ordered</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Results</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTests.map((test) => (
                <tr key={test._id || test.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                        <User className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{getPatientName(test)}</div>
                        {test.patient_id?.mrn && <div className="text-xs text-gray-500">MRN: {test.patient_id.mrn}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{test.test_name}</div>
                    {test.test_type && <div className="text-xs text-gray-500">{test.test_type}</div>}
                    {test.description && <div className="text-xs text-gray-400 truncate max-w-xs mt-0.5">{test.description}</div>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(test.ordered_date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      {getStatusIcon(test.status)}
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(test.status)}`}>
                        {test.status?.replace('_', ' ')}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {test.status === 'completed' && test.results ? (
                      <div className="text-sm text-green-700 font-medium">Available</div>
                    ) : (
                      <div className="text-sm text-gray-400">Pending</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => setViewingTest(test)}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                    >
                      <FileText className="h-3 w-3" /> View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* New Lab Request Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-start justify-center pt-10">
          <div className="relative mx-auto p-6 border w-full max-w-2xl shadow-xl rounded-xl bg-white">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <TestTube className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">New Lab Request</h3>
                  <p className="text-sm text-gray-500">Order a laboratory test for a patient</p>
                </div>
              </div>
              <button onClick={() => { setShowForm(false); setForm({ patient_id: '', test_name: '', test_type: '', description: '' }); setPatientSearch('') }} className="text-gray-400 hover:text-gray-600 p-1">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Patient Selection */}
              <div ref={patientDropdownRef}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Patient <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400 z-10" />
                  <input
                    type="text"
                    value={patientSearch}
                    onChange={(e) => {
                      setPatientSearch(e.target.value)
                      setShowPatientDropdown(true)
                      if (!e.target.value) {
                        setForm({ ...form, patient_id: '' })
                      }
                    }}
                    onFocus={() => setShowPatientDropdown(true)}
                    placeholder="Search patient by name or MRN..."
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    required={!form.patient_id}
                  />
                  {showPatientDropdown && (
                    <div className="absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {patients
                        .filter(p => {
                          const searchLower = patientSearch.toLowerCase()
                          const fullName = `${p.first_name || ''} ${p.last_name || ''}`.toLowerCase()
                          const mrn = (p.mrn || '').toLowerCase()
                          return !patientSearch || fullName.includes(searchLower) || mrn.includes(searchLower)
                        })
                        .slice(0, 20)
                        .map((p) => {
                          const isSelected = form.patient_id === (p._id || p.id)
                          return (
                            <button
                              key={p._id || p.id}
                              type="button"
                              onClick={() => {
                                setForm({ ...form, patient_id: p._id || p.id })
                                setPatientSearch(`${p.first_name || ''} ${p.last_name || ''}${p.mrn ? ` (${p.mrn})` : ''}`)
                                setShowPatientDropdown(false)
                              }}
                              className={`w-full text-left px-4 py-2.5 hover:bg-blue-50 flex items-center gap-3 ${isSelected ? 'bg-blue-50 border-l-2 border-blue-500' : ''}`}
                            >
                              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                <User className="h-4 w-4 text-blue-600" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900">{p.first_name} {p.last_name}</p>
                                {p.mrn && <p className="text-xs text-gray-500">MRN: {p.mrn}</p>}
                              </div>
                            </button>
                          )
                        })}
                      {patients.filter(p => {
                        const searchLower = patientSearch.toLowerCase()
                        const fullName = `${p.first_name || ''} ${p.last_name || ''}`.toLowerCase()
                        const mrn = (p.mrn || '').toLowerCase()
                        return !patientSearch || fullName.includes(searchLower) || mrn.includes(searchLower)
                      }).length === 0 && (
                        <div className="px-4 py-3 text-sm text-gray-500 text-center">
                          No patients found matching "{patientSearch}"
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {form.patient_id && (
                  <p className="mt-1 text-xs text-green-600">Patient selected</p>
                )}
              </div>

              {/* Test Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Test Category
                </label>
                <div className="relative">
                  <select
                    value={form.test_type}
                    onChange={(e) => setForm({ ...form, test_type: e.target.value, test_name: '' })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm appearance-none"
                  >
                    <option value="">Select test category</option>
                    {testTypeOptions.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Test Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Test Name <span className="text-red-500">*</span>
                </label>
                {selectedTestType && selectedTestType.tests.length > 0 ? (
                  <div className="relative">
                    <select
                      required
                      value={form.test_name}
                      onChange={(e) => setForm({ ...form, test_name: e.target.value })}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm appearance-none"
                    >
                      <option value="">Select a test</option>
                      {selectedTestType.tests.map((test) => (
                        <option key={test} value={test}>{test}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
                  </div>
                ) : (
                  <input
                    type="text"
                    required
                    value={form.test_name}
                    onChange={(e) => setForm({ ...form, test_name: e.target.value })}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    placeholder="Enter test name"
                  />
                )}
              </div>

              {/* Clinical Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Clinical Notes / Instructions
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Add any clinical notes or special instructions for the lab technician..."
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setForm({ patient_id: '', test_name: '', test_type: '', description: '' }); setPatientSearch('') }}
                  className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Submit Request
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Test Details Modal */}
      {viewingTest && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-start justify-center pt-10">
          <div className="relative mx-auto p-6 border w-full max-w-lg shadow-xl rounded-xl bg-white">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <TestTube className="h-5 w-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Lab Test Details</h3>
              </div>
              <button onClick={() => setViewingTest(null)} className="text-gray-400 hover:text-gray-600 p-1">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Patient</p>
                  <p className="text-sm font-medium text-gray-900 mt-1">{getPatientName(viewingTest)}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Status</p>
                  <span className={`inline-flex items-center gap-1 mt-1 px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(viewingTest.status)}`}>
                    {getStatusIcon(viewingTest.status)}
                    {viewingTest.status?.replace('_', ' ')}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Test Name</p>
                  <p className="text-sm font-medium text-gray-900 mt-1">{viewingTest.test_name}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Test Type</p>
                  <p className="text-sm font-medium text-gray-900 mt-1">{viewingTest.test_type || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Ordered Date</p>
                  <p className="text-sm font-medium text-gray-900 mt-1">{formatDate(viewingTest.ordered_date)}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Completed Date</p>
                  <p className="text-sm font-medium text-gray-900 mt-1">{viewingTest.completed_date ? formatDate(viewingTest.completed_date) : 'N/A'}</p>
                </div>
              </div>

              {viewingTest.description && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Clinical Notes</p>
                  <p className="text-sm text-gray-700">{viewingTest.description}</p>
                </div>
              )}

              {viewingTest.results && (
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-xs font-medium text-green-700 uppercase tracking-wide mb-1">Test Results</p>
                  <p className="text-sm text-green-800 whitespace-pre-wrap">{viewingTest.results}</p>
                  {viewingTest.normal_range && (
                    <p className="text-xs text-green-600 mt-2">Normal Range: {viewingTest.normal_range}</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t mt-4">
              <button
                onClick={() => setViewingTest(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LabRequest
