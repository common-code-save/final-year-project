import React, { useState, useEffect, useCallback } from 'react'
import { Database, RefreshCw, AlertTriangle, Download } from 'lucide-react'
import { api } from '../../services/api'

const DataControl = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [dataStats, setDataStats] = useState([])
  const [duplicateRecords, setDuplicateRecords] = useState([])
  const [validationIssues, setValidationIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [scanning, setScanning] = useState(false)

  const fetchDataStats = useCallback(async () => {
    setLoading(true)
    try {
      const result = await api.get('/admin/monitoring')
      if (result?.data?.tableStats) {
        const ts = result.data.tableStats
        setDataStats([
          { table: 'Users', total: ts.users || 0, valid: ts.users || 0, invalid: 0, duplicates: 0 },
          { table: 'Patients', total: ts.patients || 0, valid: ts.patients || 0, invalid: 0, duplicates: 0 },
          { table: 'Appointments', total: ts.appointments || 0, valid: ts.appointments || 0, invalid: 0, duplicates: 0 },
          { table: 'Medical Records', total: ts.medical_records || 0, valid: ts.medical_records || 0, invalid: 0, duplicates: 0 },
          { table: 'Prescriptions', total: ts.prescriptions || 0, valid: ts.prescriptions || 0, invalid: 0, duplicates: 0 },
          { table: 'Lab Tests', total: ts.lab_tests || 0, valid: ts.lab_tests || 0, invalid: 0, duplicates: 0 },
        ])
      }
    } catch (err) {
      console.error('Failed to fetch data stats:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDataStats()
  }, [fetchDataStats])

  const getConfidenceColor = (confidence) => {
    if (confidence >= 95) return 'bg-red-100 text-red-800'
    if (confidence >= 80) return 'bg-yellow-100 text-yellow-800'
    return 'bg-green-100 text-green-800'
  }

  const runFullScan = async () => {
    setScanning(true)
    try {
      const result = await api.get('/admin/monitoring')
      if (result?.data) {
        if (result.data.tableStats) {
          const ts = result.data.tableStats
          setDataStats([
            { table: 'Users', total: ts.users || 0, valid: ts.users || 0, invalid: 0, duplicates: 0 },
            { table: 'Patients', total: ts.patients || 0, valid: ts.patients || 0, invalid: 0, duplicates: 0 },
            { table: 'Appointments', total: ts.appointments || 0, valid: ts.appointments || 0, invalid: 0, duplicates: 0 },
            { table: 'Medical Records', total: ts.medical_records || 0, valid: ts.medical_records || 0, invalid: 0, duplicates: 0 },
            { table: 'Prescriptions', total: ts.prescriptions || 0, valid: ts.prescriptions || 0, invalid: 0, duplicates: 0 },
            { table: 'Lab Tests', total: ts.lab_tests || 0, valid: ts.lab_tests || 0, invalid: 0, duplicates: 0 },
          ])
        }
        setDuplicateRecords(result.data.duplicates || [])
        setValidationIssues(result.data.validationIssues || [])
      }
    } catch (err) {
      console.error('Failed to run scan:', err)
    } finally {
      setScanning(false)
    }
  }

  const handleMerge = async (id) => {
    try {
      await api.post(`/admin/data-control/merge/${id}`)
      setDuplicateRecords(duplicateRecords.filter(r => r.id !== id))
    } catch (err) {
      console.error('Failed to merge:', err)
      alert('Failed to merge duplicate record')
    }
  }

  const handleIgnore = (id) => {
    setDuplicateRecords(duplicateRecords.filter(r => r.id !== id))
  }

  const handleFix = async (id) => {
    try {
      await api.post(`/admin/data-control/fix/${id}`)
      setValidationIssues(validationIssues.filter(i => i.id !== id))
    } catch (err) {
      console.error('Failed to fix:', err)
      alert('Failed to fix validation issue')
    }
  }

  const renderDuplicates = () => (
    <div className="space-y-6">
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center">
          <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
          <p className="text-sm text-yellow-800">
            Found <strong>{duplicateRecords.length}</strong> potential duplicate records that need review.
          </p>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Original ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duplicate ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Match Field</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Confidence</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {duplicateRecords.map((record) => (
              <tr key={record.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.type}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.mrn}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">{record.duplicateMrn}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.field}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getConfidenceColor(record.confidence)}`}>
                    {record.confidence}%
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleMerge(record.id)}
                      className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                    >
                      Merge
                    </button>
                    <button
                      onClick={() => handleIgnore(record.id)}
                      className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-xs hover:bg-gray-300"
                    >
                      Ignore
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  const renderValidation = () => (
    <div className="space-y-6">
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center">
          <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
          <p className="text-sm text-red-800">
            Found <strong>{validationIssues.length}</strong> data validation issues.
          </p>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Table</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Field</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issue</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Record</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {validationIssues.map((issue) => (
              <tr key={issue.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{issue.table}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{issue.field}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">{issue.issue}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{issue.record}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">{issue.value || '(empty)'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button
                    onClick={() => handleFix(issue.id)}
                    className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700"
                  >
                    Fix
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  const renderOverview = () => (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Table</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Records</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valid</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invalid</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duplicates</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Health</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {dataStats.map((stat) => {
            const healthPercent = ((stat.valid / stat.total) * 100).toFixed(1)
            return (
              <tr key={stat.table} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{stat.table}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{stat.total.toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">{stat.valid.toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">{stat.invalid}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-600">{stat.duplicates}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                      <div className={`h-2 rounded-full ${healthPercent >= 99 ? 'bg-green-500' : healthPercent >= 95 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${healthPercent}%` }} />
                    </div>
                    <span className="text-sm text-gray-600">{healthPercent}%</span>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Data Control & Integrity</h1>
          <p className="text-sm text-gray-500">Manage data quality, remove duplicates, and validate records</p>
        </div>
        <div className="flex space-x-3">
          <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </button>
          <button
            onClick={runFullScan}
            disabled={scanning}
            className="flex items-center px-4 py-2 bg-violet-600 text-white rounded-md hover:bg-violet-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${scanning ? 'animate-spin' : ''}`} />
            {scanning ? 'Scanning...' : 'Run Full Scan'}
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { key: 'overview', label: 'Overview' },
              { key: 'duplicates', label: 'Duplicates' },
              { key: 'validation', label: 'Validation' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? 'border-violet-500 text-violet-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'duplicates' && renderDuplicates()}
          {activeTab === 'validation' && renderValidation()}
        </div>
      </div>
    </div>
  )
}

export default DataControl
