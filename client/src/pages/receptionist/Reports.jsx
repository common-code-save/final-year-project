import React, { useState, useEffect } from 'react'
import { BarChart3, Calendar, Download, RefreshCw } from 'lucide-react'
import { api } from '../../services/api'

const Reports = () => {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => { fetchReport() }, [reportDate])

  const fetchReport = async () => {
    try {
      setLoading(true)
      const result = await api.get('/reception/reports/daily', { params: { date: reportDate } })
      if (result?.data) setReport(result.data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin mx-auto"></div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Daily Reports</h1>
        <div className="flex gap-3">
          <input type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md" />
          <button onClick={fetchReport} className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </button>
        </div>
      </div>

      {report && (
        <>
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-teal-600" /> Report for {new Date(report.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border rounded-lg p-4">
                <h4 className="font-medium text-gray-700 mb-3">Appointments</h4>
                <div className="space-y-2">
                  {Object.entries(report.appointments || {}).map(([status, count]) => (
                    <div key={status} className="flex justify-between">
                      <span className="text-sm text-gray-600 capitalize">{status}</span>
                      <span className="text-sm font-medium">{count}</span>
                    </div>
                  ))}
                  {Object.keys(report.appointments || {}).length === 0 && <p className="text-sm text-gray-400">No appointments</p>}
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <h4 className="font-medium text-gray-700 mb-3">Patient Queue</h4>
                <div className="space-y-2">
                  {Object.entries(report.queue || {}).map(([status, count]) => (
                    <div key={status} className="flex justify-between">
                      <span className="text-sm text-gray-600 capitalize">{status.replace('_', ' ')}</span>
                      <span className="text-sm font-medium">{count}</span>
                    </div>
                  ))}
                  {Object.keys(report.queue || {}).length === 0 && <p className="text-sm text-gray-400">No queue activity</p>}
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <h4 className="font-medium text-gray-700 mb-3">Billing</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Total Bills</span>
                    <span className="text-sm font-medium">{report.billing?.total_bills || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Total Amount</span>
                    <span className="text-sm font-medium">ETB {(report.billing?.total_amount || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Total Collected</span>
                    <span className="text-sm font-medium text-green-600">ETB {(report.billing?.total_paid || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 bg-teal-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-teal-700">New Patients Registered</p>
                  <p className="text-3xl font-bold text-teal-900">{report.new_patients || 0}</p>
                </div>
                <BarChart3 className="h-12 w-12 text-teal-300" />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Reports
