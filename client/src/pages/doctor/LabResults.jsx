import React, { useState, useEffect } from 'react'
import {
  TestTube,
  Search,
  User,
  CheckCircle,
  FileText,
  RefreshCw,
  Calendar,
  Stethoscope,
  Printer,
  Eye,
  X,
  TrendingUp,
  AlertTriangle,
  Download
} from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'

const LabResults = () => {
  const { user } = useAuth()
  const [labTests, setLabTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTest, setSelectedTest] = useState(null)
  const [filterType, setFilterType] = useState('all')

  useEffect(() => {
    fetchCompletedTests()
  }, [])

  const fetchCompletedTests = async () => {
    try {
      setLoading(true)
      const response = await api.get('/lab', { params: { status: 'completed', limit: 100 } })
      if (response?.data) {
        const tests = response.data.labTests || response.data.data?.labTests || []
        setLabTests(tests)
      }
    } catch (err) {
      console.error('Error fetching lab results:', err)
      toast.error('Failed to load lab results')
    } finally {
      setLoading(false)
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

  const getDoctorName = (test) => {
    if (test.doctor_id?.user_id) {
      return `Dr. ${test.doctor_id.user_id.first_name || ''} ${test.doctor_id.user_id.last_name || ''}`.trim()
    }
    if (test.doctor_first_name) {
      return `Dr. ${test.doctor_first_name} ${test.doctor_last_name || ''}`.trim()
    }
    return 'Unknown Doctor'
  }

  const getTechName = (test) => {
    if (test.technician_id?.first_name) {
      return `${test.technician_id.first_name} ${test.technician_id.last_name || ''}`.trim()
    }
    if (test.tech_first_name) {
      return `${test.tech_first_name} ${test.tech_last_name || ''}`.trim()
    }
    return 'N/A'
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric'
      })
    } catch {
      return dateStr
    }
  }

  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A'
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      })
    } catch {
      return dateStr
    }
  }

  const testTypes = [...new Set(labTests.map(t => t.test_type).filter(Boolean))]

  const filteredTests = labTests.filter(test => {
    const patientName = getPatientName(test).toLowerCase()
    const testName = (test.test_name || '').toLowerCase()
    const matchesSearch = !searchTerm || patientName.includes(searchTerm.toLowerCase()) || testName.includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || test.test_type === filterType
    return matchesSearch && matchesType
  })

  const handlePrint = (test) => {
    const printWindow = window.open('', '_blank')
    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Lab Report - ${test.test_name}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
          .header { text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 20px; }
          .header h1 { color: #2563eb; margin: 0; }
          .header p { color: #666; margin: 5px 0; }
          .section { margin-bottom: 20px; }
          .section h3 { color: #1e40af; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
          .info-item { padding: 8px; background: #f9fafb; border-radius: 4px; }
          .info-item label { font-size: 12px; color: #6b7280; text-transform: uppercase; }
          .info-item p { font-weight: 600; margin: 2px 0; }
          .results-box { background: #f0fdf4; border: 1px solid #86efac; padding: 16px; border-radius: 8px; }
          .results-box h4 { color: #166534; margin-top: 0; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #9ca3af; text-align: center; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Laboratory Report</h1>
          <p>University of Gondar Student Clinic</p>
          <p>Medical Record System</p>
        </div>
        <div class="section">
          <h3>Test Information</h3>
          <div class="info-grid">
            <div class="info-item"><label>Test Name</label><p>${test.test_name}</p></div>
            <div class="info-item"><label>Test Type</label><p>${test.test_type || 'N/A'}</p></div>
            <div class="info-item"><label>Patient</label><p>${getPatientName(test)}</p></div>
            <div class="info-item"><label>Ordered By</label><p>${getDoctorName(test)}</p></div>
            <div class="info-item"><label>Order Date</label><p>${formatDate(test.ordered_date)}</p></div>
            <div class="info-item"><label>Completed Date</label><p>${formatDate(test.completed_date)}</p></div>
          </div>
        </div>
        ${test.description ? `<div class="section"><h3>Clinical Notes</h3><p>${test.description}</p></div>` : ''}
        <div class="section">
          <h3>Results</h3>
          <div class="results-box">
            <h4>Test Results</h4>
            <p>${test.results || 'No results recorded'}</p>
            ${test.normal_range ? `<p style="font-size: 13px; color: #166534; margin-top: 10px;"><strong>Normal Range:</strong> ${test.normal_range}</p>` : ''}
          </div>
        </div>
        <div class="section">
          <h3>Personnel</h3>
          <div class="info-grid">
            <div class="info-item"><label>Technician</label><p>${getTechName(test)}</p></div>
            <div class="info-item"><label>Ordering Physician</label><p>${getDoctorName(test)}</p></div>
          </div>
        </div>
        <div class="footer">
          <p>Generated on ${new Date().toLocaleString()} | Medical Record System</p>
        </div>
      </body>
      </html>
    `
    printWindow.document.write(content)
    printWindow.document.close()
    printWindow.print()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Loading Lab Results...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Lab Results</h1>
          <p className="text-sm text-gray-500">View completed laboratory test results for your patients</p>
        </div>
        <button onClick={fetchCompletedTests}
          className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white shadow rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2.5 rounded-lg bg-green-500">
              <CheckCircle className="h-5 w-5 text-white" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Completed Tests</p>
              <p className="text-xl font-semibold text-gray-900">{labTests.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2.5 rounded-lg bg-blue-500">
              <TestTube className="h-5 w-5 text-white" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Test Categories</p>
              <p className="text-xl font-semibold text-gray-900">{testTypes.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2.5 rounded-lg bg-purple-500">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">This Month</p>
              <p className="text-xl font-semibold text-gray-900">
                {labTests.filter(t => {
                  const d = new Date(t.completed_date)
                  const now = new Date()
                  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
                }).length}
              </p>
            </div>
          </div>
        </div>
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
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
        >
          <option value="all">All Types</option>
          {testTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      {/* Results Cards */}
      {filteredTests.length === 0 ? (
        <div className="bg-white shadow rounded-lg">
          <div className="flex flex-col items-center justify-center py-16">
            <CheckCircle className="h-16 w-16 text-gray-200 mb-4" />
            <p className="text-gray-500 font-medium">No completed lab results found</p>
            <p className="text-sm text-gray-400 mt-1">Lab test results will appear here once completed by the lab technician</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredTests.map((test) => (
            <div key={test._id || test.id} className="bg-white shadow rounded-xl overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900">{test.test_name}</h4>
                      <p className="text-xs text-gray-500">{test.test_type || 'General'}</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    Completed
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-600">Patient:</span>
                    <span className="font-medium text-gray-900">{getPatientName(test)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-600">Completed:</span>
                    <span className="font-medium text-gray-900">{formatDate(test.completed_date)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Stethoscope className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-600">Ordered by:</span>
                    <span className="font-medium text-gray-900">{getDoctorName(test)}</span>
                  </div>
                </div>

                {test.results && (
                  <div className="p-3 bg-green-50 rounded-lg mb-4">
                    <p className="text-xs font-medium text-green-700 uppercase tracking-wide mb-1">Results</p>
                    <p className="text-sm text-green-800 line-clamp-2">{test.results}</p>
                    {test.normal_range && (
                      <p className="text-xs text-green-600 mt-1">Normal Range: {test.normal_range}</p>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-3 border-t">
                  <button
                    onClick={() => setSelectedTest(test)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                    View Full Results
                  </button>
                  <button
                    onClick={() => handlePrint(test)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <Printer className="h-4 w-4" />
                    Print
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed Result Modal */}
      {selectedTest && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-start justify-center pt-10">
          <div className="relative mx-auto p-6 border w-full max-w-2xl shadow-xl rounded-xl bg-white">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-green-100 rounded-lg">
                  <FileText className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Lab Report</h3>
                  <p className="text-sm text-gray-500">{selectedTest.test_name}</p>
                </div>
              </div>
              <button onClick={() => setSelectedTest(null)} className="text-gray-400 hover:text-gray-600 p-1">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Patient & Test Info */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Patient Information</h4>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-gray-500">Name</p>
                    <p className="text-sm font-medium text-gray-900">{getPatientName(selectedTest)}</p>
                  </div>
                  {selectedTest.patient_id?.mrn && (
                    <div>
                      <p className="text-xs text-gray-500">MRN</p>
                      <p className="text-sm font-medium text-gray-900">{selectedTest.patient_id.mrn}</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Test Information</h4>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-gray-500">Test</p>
                    <p className="text-sm font-medium text-gray-900">{selectedTest.test_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Category</p>
                    <p className="text-sm font-medium text-gray-900">{selectedTest.test_type || 'General'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-600 font-medium">Ordered</p>
                <p className="text-sm font-semibold text-blue-900 mt-1">{formatDate(selectedTest.ordered_date)}</p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <p className="text-xs text-purple-600 font-medium">Completed</p>
                <p className="text-sm font-semibold text-purple-900 mt-1">{formatDate(selectedTest.completed_date)}</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-xs text-green-600 font-medium">Status</p>
                <p className="text-sm font-semibold text-green-900 mt-1 capitalize">{selectedTest.status?.replace('_', ' ')}</p>
              </div>
            </div>

            {/* Clinical Notes */}
            {selectedTest.description && (
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Clinical Notes / Instructions</h4>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">{selectedTest.description}</p>
                </div>
              </div>
            )}

            {/* Results */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Test Results</h4>
              <div className="p-5 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-800 whitespace-pre-wrap">{selectedTest.results || 'No results recorded'}</p>
                    {selectedTest.normal_range && (
                      <div className="mt-3 pt-3 border-t border-green-200">
                        <p className="text-xs text-green-600">
                          <strong>Normal Range:</strong> {selectedTest.normal_range}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Personnel */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 font-medium">Ordering Physician</p>
                <p className="text-sm font-medium text-gray-900 mt-1">{getDoctorName(selectedTest)}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-500 font-medium">Lab Technician</p>
                <p className="text-sm font-medium text-gray-900 mt-1">{getTechName(selectedTest)}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                onClick={() => handlePrint(selectedTest)}
                className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Printer className="h-4 w-4 mr-2" />
                Print Report
              </button>
              <button
                onClick={() => setSelectedTest(null)}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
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

export default LabResults
