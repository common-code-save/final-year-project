import React, { useState, useEffect, useCallback } from 'react'
import {
  TestTube,
  Search,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  RefreshCw,
  Beaker,
  User,
  Calendar,
  Printer,
  Eye,
  Filter,
  X
} from 'lucide-react'
import { api } from '../../services/api'
import toast from 'react-hot-toast'

const LabResults = () => {
  const [labTests, setLabTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('completed')
  const [filterType, setFilterType] = useState('all')
  const [testTypes, setTestTypes] = useState([])

  const [selectedTest, setSelectedTest] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showResultForm, setShowResultForm] = useState(false)
  const [resultData, setResultData] = useState({ results: '', normal_range: '' })
  const [submitting, setSubmitting] = useState(false)
  const [processingId, setProcessingId] = useState(null)

  const fetchLabTests = useCallback(async () => {
    try {
      setLoading(true)
      const [testsRes, typesRes] = await Promise.allSettled([
        api.get('/lab', { params: { limit: 100 } }),
        api.get('/lab/test-types')
      ])

      if (testsRes.status === 'fulfilled') {
        const data = testsRes.value?.data
        if (data?.labTests) {
          setLabTests(data.labTests)
        } else if (Array.isArray(data)) {
          setLabTests(data)
        }
      }

      if (typesRes.status === 'fulfilled' && typesRes.value?.data?.testTypes) {
        setTestTypes(typesRes.value.data.testTypes)
      }
    } catch (err) {
      console.error('Error fetching lab tests:', err)
      toast.error('Failed to load lab results')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchLabTests()
  }, [fetchLabTests])

  const handleUpdateStatus = async (testId, status) => {
    try {
      setProcessingId(testId)
      await api.put(`/lab/${testId}`, { status })
      toast.success(`Status updated to ${status.replace('_', ' ')}`)
      fetchLabTests()
    } catch (err) {
      toast.error('Failed to update status')
    } finally {
      setProcessingId(null)
    }
  }

  const handleSubmitResults = async (e) => {
    e.preventDefault()
    if (!selectedTest) return
    try {
      setSubmitting(true)
      await api.put(`/lab/${selectedTest._id || selectedTest.id}/results`, resultData)
      toast.success('Results submitted successfully')
      setShowResultForm(false)
      setSelectedTest(null)
      setResultData({ results: '', normal_range: '' })
      fetchLabTests()
    } catch (err) {
      toast.error('Failed to submit results')
    } finally {
      setSubmitting(false)
    }
  }

  const handlePrintResult = (test) => {
    const printWindow = window.open('', '_blank')
    const patientName = getPatientName(test)
    const doctorName = getDoctorName(test)
    const date = test.completed_date ? new Date(test.completed_date).toLocaleDateString() : new Date().toLocaleDateString()

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Lab Report - ${test.test_name}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
          .header { text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
          .header h1 { margin: 0; color: #2563eb; font-size: 24px; }
          .header p { margin: 5px 0; color: #666; font-size: 14px; }
          .section { margin-bottom: 20px; }
          .section h3 { border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; color: #374151; font-size: 16px; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
          .info-item { padding: 8px 0; }
          .info-item label { font-weight: bold; color: #6b7280; font-size: 13px; display: block; }
          .info-item span { color: #111827; font-size: 14px; }
          .results-box { background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 16px; margin-top: 10px; }
          .results-box h4 { color: #166534; margin: 0 0 8px 0; }
          .results-box p { color: #15803d; margin: 4px 0; }
          .footer { margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 15px; text-align: center; color: #9ca3af; font-size: 12px; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>University of Gondar Student Clinic</h1>
          <p>Clinical Laboratory - Test Report</p>
          <p>Ground Floor, Main Clinic Building | Phone: +251 581 110 206</p>
        </div>

        <div class="section">
          <h3>Patient Information</h3>
          <div class="info-grid">
            <div class="info-item"><label>Patient Name</label><span>${patientName}</span></div>
            <div class="info-item"><label>MRN</label><span>${test.patient_id?.mrn || 'N/A'}</span></div>
          </div>
        </div>

        <div class="section">
          <h3>Test Information</h3>
          <div class="info-grid">
            <div class="info-item"><label>Test Name</label><span>${test.test_name}</span></div>
            <div class="info-item"><label>Test Type</label><span>${test.test_type || 'N/A'}</span></div>
            <div class="info-item"><label>Ordered By</label><span>${doctorName}</span></div>
            <div class="info-item"><label>Ordered Date</label><span>${test.ordered_date ? new Date(test.ordered_date).toLocaleDateString() : 'N/A'}</span></div>
            <div class="info-item"><label>Completed Date</label><span>${date}</span></div>
            <div class="info-item"><label>Status</label><span>${test.status?.replace('_', ' ')}</span></div>
          </div>
          ${test.description ? `<p style="margin-top:10px;color:#6b7280;font-size:13px;"><strong>Clinical Notes:</strong> ${test.description}</p>` : ''}
        </div>

        ${test.results ? `
        <div class="section">
          <h3>Results</h3>
          <div class="results-box">
            <h4>Test Results</h4>
            <p>${test.results}</p>
            ${test.normal_range ? `<p style="font-size:12px;margin-top:8px;"><strong>Normal Range:</strong> ${test.normal_range}</p>` : ''}
          </div>
        </div>
        ` : '<p style="color:#9ca3af;font-style:italic;">Results pending...</p>'}

        <div class="footer">
          <p>This is a computer-generated report. Report generated on ${new Date().toLocaleString()}</p>
          <p>University of Gondar Student Clinic - Medical Record System</p>
        </div>
      </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => printWindow.print(), 500)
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
      case 'processing': return <TestTube className="h-4 w-4" />
      case 'completed': return <CheckCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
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

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    try {
      return new Date(dateStr).toLocaleDateString()
    } catch {
      return dateStr
    }
  }

  const filteredTests = labTests.filter(test => {
    const patientName = getPatientName(test).toLowerCase()
    const testName = (test.test_name || '').toLowerCase()
    const matchesSearch = !searchTerm || patientName.includes(searchTerm.toLowerCase()) || testName.includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || test.status === filterStatus
    const matchesType = filterType === 'all' || test.test_type === filterType
    return matchesSearch && matchesStatus && matchesType
  })

  const completedCount = labTests.filter(t => t.status === 'completed').length
  const processingCount = labTests.filter(t => t.status === 'processing').length
  const orderedCount = labTests.filter(t => t.status === 'ordered').length
  const collectedCount = labTests.filter(t => t.status === 'sample_collected').length

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Lab Results...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Lab Results</h1>
          <p className="text-sm text-gray-500">
            {completedCount} completed | {processingCount} processing | {orderedCount + collectedCount} pending
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 text-sm">
            {orderedCount > 0 && <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full">{orderedCount} Ordered</span>}
            {collectedCount > 0 && <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">{collectedCount} Collected</span>}
            {processingCount > 0 && <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full">{processingCount} Processing</span>}
            {completedCount > 0 && <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full">{completedCount} Completed</span>}
          </div>
          <button
            onClick={fetchLabTests}
            className="flex items-center px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
          >
            <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="flex gap-4 bg-white p-4 rounded-lg shadow flex-wrap">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by patient name or test name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Status</option>
          <option value="ordered">Ordered</option>
          <option value="sample_collected">Sample Collected</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Types</option>
          {testTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Test Results</h3>
          </div>
          {filteredTests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Beaker className="h-12 w-12 text-gray-300 mb-4" />
              <p className="text-gray-500">No lab results found</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Test</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTests.map((test) => {
                  const testId = test._id || test.id
                  const isSelected = selectedTest && (selectedTest._id || selectedTest.id) === testId
                  return (
                    <tr
                      key={testId}
                      className={`hover:bg-gray-50 cursor-pointer ${isSelected ? 'bg-blue-50' : ''}`}
                      onClick={() => setSelectedTest(test)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                            <User className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{getPatientName(test)}</div>
                            {test.patient_id?.mrn && <div className="text-xs text-gray-500">{test.patient_id.mrn}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{test.test_name}</div>
                        {test.test_type && <div className="text-xs text-gray-500">{test.test_type}</div>}
                        <div className="text-xs text-gray-400">{getDoctorName(test)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {getStatusIcon(test.status)}
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(test.status)}`}>
                            {test.status?.replace('_', ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={(e) => { e.stopPropagation(); setSelectedTest(test); setShowDetailModal(true) }}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {test.status === 'ordered' && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleUpdateStatus(testId, 'sample_collected') }}
                              disabled={processingId === testId}
                              className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50"
                            >
                              Collect
                            </button>
                          )}
                          {test.status === 'sample_collected' && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleUpdateStatus(testId, 'processing') }}
                              disabled={processingId === testId}
                              className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200 disabled:opacity-50"
                            >
                              Process
                            </button>
                          )}
                          {test.status === 'processing' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedTest(test)
                                setShowResultForm(true)
                                setResultData({ results: '', normal_range: '' })
                              }}
                              className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                            >
                              Enter Results
                            </button>
                          )}
                          {test.status === 'completed' && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handlePrintResult(test) }}
                              className="p-1.5 text-gray-600 hover:bg-gray-50 rounded"
                              title="Print Report"
                            >
                              <Printer className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              {selectedTest ? 'Result Details' : 'Select a Test'}
            </h3>
          </div>
          <div className="p-6">
            {selectedTest ? (
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Patient</span>
                    <span className="font-medium text-gray-900">{getPatientName(selectedTest)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Test</span>
                    <span className="font-medium text-gray-900">{selectedTest.test_name}</span>
                  </div>
                  {selectedTest.test_type && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Type</span>
                      <span className="text-gray-900">{selectedTest.test_type}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500">Ordered By</span>
                    <span className="text-gray-900">{getDoctorName(selectedTest)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Date</span>
                    <span className="text-gray-900">{formatDate(selectedTest.ordered_date)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Status</span>
                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusColor(selectedTest.status)}`}>
                      {selectedTest.status?.replace('_', ' ')}
                    </span>
                  </div>
                  {selectedTest.completed_date && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Completed</span>
                      <span className="text-gray-900">{formatDate(selectedTest.completed_date)}</span>
                    </div>
                  )}
                </div>

                {selectedTest.results ? (
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-800 mb-2">Results</h4>
                    <p className="text-sm text-green-700">{selectedTest.results}</p>
                    {selectedTest.normal_range && (
                      <p className="text-xs text-green-600 mt-2">Normal Range: {selectedTest.normal_range}</p>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-yellow-50 rounded-lg text-center">
                    <Clock className="h-8 w-8 mx-auto text-yellow-400 mb-2" />
                    <p className="text-sm text-yellow-700">Results pending</p>
                  </div>
                )}

                {selectedTest.description && (
                  <div className="p-3 bg-gray-50 rounded-lg text-sm">
                    <p className="font-medium text-gray-700 mb-1">Clinical Notes</p>
                    <p className="text-gray-600">{selectedTest.description}</p>
                  </div>
                )}

                <div className="flex space-x-2">
                  {selectedTest.status === 'processing' && (
                    <button
                      onClick={() => {
                        setShowResultForm(true)
                        setResultData({ results: '', normal_range: '' })
                      }}
                      className="flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Enter Results
                    </button>
                  )}
                  {selectedTest.status === 'completed' && (
                    <button
                      onClick={() => handlePrintResult(selectedTest)}
                      className="flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                    >
                      <Printer className="h-4 w-4 mr-2" />
                      Print Report
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p>Select a test to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showResultForm && selectedTest && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-medium text-gray-900">Enter Lab Results</h3>
              <button onClick={() => { setShowResultForm(false); setSelectedTest(null) }} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mb-4 p-3 bg-gray-50 rounded text-sm">
              <p><strong>Test:</strong> {selectedTest.test_name}</p>
              <p><strong>Patient:</strong> {getPatientName(selectedTest)}</p>
              {selectedTest.test_type && <p><strong>Type:</strong> {selectedTest.test_type}</p>}
            </div>
            <form onSubmit={handleSubmitResults} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Test Results *</label>
                <textarea
                  required
                  value={resultData.results}
                  onChange={(e) => setResultData({ ...resultData, results: e.target.value })}
                  rows={4}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter test results..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Normal Range</label>
                <input
                  type="text"
                  value={resultData.normal_range}
                  onChange={(e) => setResultData({ ...resultData, normal_range: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 4.5-11.0 K/uL"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => { setShowResultForm(false); setSelectedTest(null) }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {submitting ? 'Submitting...' : 'Submit Results'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetailModal && selectedTest && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-6 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-medium text-gray-900">Lab Test Report</h3>
              <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg text-center">
                <h4 className="font-semibold text-blue-900">University of Gondar Student Clinic</h4>
                <p className="text-sm text-blue-700">Clinical Laboratory Report</p>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg text-sm">
                <div>
                  <p className="text-gray-500 mb-1">Patient Name</p>
                  <p className="font-medium text-gray-900">{getPatientName(selectedTest)}</p>
                </div>
                <div>
                  <p className="text-gray-500 mb-1">MRN</p>
                  <p className="font-medium text-gray-900">{selectedTest.patient_id?.mrn || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-500 mb-1">Test Name</p>
                  <p className="font-medium text-gray-900">{selectedTest.test_name}</p>
                </div>
                <div>
                  <p className="text-gray-500 mb-1">Test Type</p>
                  <p className="font-medium text-gray-900">{selectedTest.test_type || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-500 mb-1">Ordered By</p>
                  <p className="font-medium text-gray-900">{getDoctorName(selectedTest)}</p>
                </div>
                <div>
                  <p className="text-gray-500 mb-1">Ordered Date</p>
                  <p className="font-medium text-gray-900">{formatDate(selectedTest.ordered_date)}</p>
                </div>
                <div>
                  <p className="text-gray-500 mb-1">Status</p>
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusColor(selectedTest.status)}`}>
                    {selectedTest.status?.replace('_', ' ')}
                  </span>
                </div>
                {selectedTest.completed_date && (
                  <div>
                    <p className="text-gray-500 mb-1">Completed Date</p>
                    <p className="font-medium text-gray-900">{formatDate(selectedTest.completed_date)}</p>
                  </div>
                )}
              </div>

              {selectedTest.description && (
                <div className="p-3 bg-gray-50 rounded-lg text-sm">
                  <p className="text-gray-500 mb-1">Clinical Notes</p>
                  <p className="text-gray-700">{selectedTest.description}</p>
                </div>
              )}

              {selectedTest.results ? (
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <h4 className="font-medium text-green-800 mb-2 flex items-center">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Test Results
                  </h4>
                  <p className="text-green-700 whitespace-pre-wrap">{selectedTest.results}</p>
                  {selectedTest.normal_range && (
                    <p className="text-xs text-green-600 mt-3 pt-2 border-t border-green-200">
                      <strong>Normal Range:</strong> {selectedTest.normal_range}
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200 text-center">
                  <Clock className="h-8 w-8 mx-auto text-yellow-400 mb-2" />
                  <p className="text-sm text-yellow-700">Results are pending. The test has not been completed yet.</p>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t mt-4">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Close
              </button>
              {selectedTest.status === 'completed' && (
                <button
                  onClick={() => { setShowDetailModal(false); handlePrintResult(selectedTest) }}
                  className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  <Printer className="h-4 w-4 mr-2" />
                  Print Report
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LabResults
