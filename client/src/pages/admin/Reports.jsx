import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  BarChart3, FileText, Download, Users, Calendar, Activity,
  TrendingUp, RefreshCw, Filter, TestTube, ClipboardList,
  Shield, Clock, CheckCircle, XCircle, AlertCircle, ChevronDown
} from 'lucide-react'
import { api } from '../../services/api'
import toast from 'react-hot-toast'

const Reports = () => {
  const [searchParams] = useSearchParams()
  const [activeReport, setActiveReport] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(null)
  const [reportData, setReportData] = useState(null)
  const [summary, setSummary] = useState(null)

  // Filters
  const [userType, setUserType] = useState('')
  const [role, setRole] = useState('')
  const [activityType, setActivityType] = useState('')
  const [status, setStatus] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  // Build current filter params
  const getFilterParams = useCallback(() => {
    const params = { reportType: activeReport }
    if (userType) params.userType = userType
    if (role) params.role = role
    if (activityType) params.activityType = activityType
    if (status) params.status = status
    if (startDate) params.startDate = startDate
    if (endDate) params.endDate = endDate
    return params
  }, [activeReport, userType, role, activityType, status, startDate, endDate])

  // Fetch report data
  const fetchReportData = useCallback(async () => {
    setLoading(true)
    try {
      const result = await api.get('/reports/data', { params: getFilterParams() })
      if (result?.data) {
        setReportData(result.data)
      }
    } catch (err) {
      console.error('Failed to fetch report data:', err)
      toast.error('Failed to load report data')
    } finally {
      setLoading(false)
    }
  }, [getFilterParams])

  // Fetch summary stats
  const fetchSummary = useCallback(async () => {
    try {
      const params = {}
      if (startDate) params.startDate = startDate
      if (endDate) params.endDate = endDate
      const result = await api.get('/reports/summary', { params })
      if (result?.data) {
        setSummary(result.data)
      }
    } catch (err) {
      console.error('Failed to fetch summary:', err)
    }
  }, [startDate, endDate])

  useEffect(() => {
    fetchReportData()
  }, [fetchReportData])

  useEffect(() => {
    fetchSummary()
  }, [fetchSummary])

  // Handle query parameter actions from dashboard navigation
  useEffect(() => {
    const action = searchParams.get('action')
    if (action) {
      if (action === 'export-pdf') {
        handleDownload('pdf')
      } else if (action === 'export-excel') {
        handleDownload('excel')
      } else {
        setActiveReport(action)
      }
    }
  }, [searchParams])

  // Download report
  const handleDownload = async (format) => {
    setDownloading(format)
    try {
      const params = getFilterParams()
      const endpoint = `/reports/download/${format}`
      await api.download(endpoint, params)
      toast.success(`Report downloaded as ${format.toUpperCase()}`)
    } catch (err) {
      console.error(`${format} download error:`, err)
      toast.error(`Failed to download ${format.toUpperCase()} report`)
    } finally {
      setDownloading(null)
    }
  }

  // Clear all filters
  const clearFilters = () => {
    setUserType('')
    setRole('')
    setActivityType('')
    setStatus('')
    setStartDate('')
    setEndDate('')
  }

  const hasActiveFilters = userType || role || activityType || status || startDate || endDate

  // Report type tabs
  const reportTypes = [
    { id: 'overview', title: 'Overview', icon: BarChart3 },
    { id: 'users', title: 'Users', icon: Users },
    { id: 'patients', title: 'Patients', icon: Users },
    { id: 'appointments', title: 'Appointments', icon: Calendar },
    { id: 'lab_results', title: 'Lab Results', icon: TestTube },
    { id: 'audit_logs', title: 'Audit Logs', icon: Shield },
  ]

  // Status options per report type
  const getStatusOptions = () => {
    switch (activeReport) {
      case 'users':
        return [
          { value: 'approved', label: 'Approved' },
          { value: 'pending', label: 'Pending' },
          { value: 'rejected', label: 'Rejected' },
        ]
      case 'appointments':
        return [
          { value: 'pending', label: 'Pending' },
          { value: 'confirmed', label: 'Confirmed' },
          { value: 'completed', label: 'Completed' },
          { value: 'cancelled', label: 'Cancelled' },
          { value: 'no_show', label: 'No Show' },
        ]
      case 'lab_results':
        return [
          { value: 'ordered', label: 'Ordered' },
          { value: 'sample_collected', label: 'Sample Collected' },
          { value: 'processing', label: 'Processing' },
          { value: 'completed', label: 'Completed' },
        ]
      default:
        return [
          { value: 'approved', label: 'Approved' },
          { value: 'pending', label: 'Pending' },
          { value: 'rejected', label: 'Rejected' },
          { value: 'completed', label: 'Completed' },
          { value: 'cancelled', label: 'Cancelled' },
        ]
    }
  }

  // ── Stat cards for overview ──
  const renderOverviewStats = () => {
    const s = summary || {}
    const stats = [
      {
        label: 'Total Users',
        value: s.users?.total ?? (loading ? '...' : '0'),
        sub: `${s.users?.approved || 0} approved, ${s.users?.pending || 0} pending`,
        icon: Users,
        gradient: 'from-blue-500 to-indigo-600'
      },
      {
        label: 'Total Patients',
        value: s.patients?.total ?? (loading ? '...' : '0'),
        sub: 'Registered patients',
        icon: Users,
        gradient: 'from-emerald-500 to-teal-600'
      },
      {
        label: 'Appointments',
        value: s.appointments?.total ?? (loading ? '...' : '0'),
        sub: `${s.appointments?.completed || 0} completed`,
        icon: Calendar,
        gradient: 'from-violet-500 to-purple-600'
      },
      {
        label: 'Lab Tests',
        value: s.labTests?.total ?? (loading ? '...' : '0'),
        sub: `${s.labTests?.completed || 0} completed`,
        icon: TestTube,
        gradient: 'from-amber-500 to-orange-600'
      },
      {
        label: 'Prescriptions',
        value: s.prescriptions?.total ?? (loading ? '...' : '0'),
        sub: 'Total issued',
        icon: ClipboardList,
        gradient: 'from-rose-500 to-pink-600'
      },
      {
        label: 'Audit Entries',
        value: s.auditLogs?.total ?? (loading ? '...' : '0'),
        sub: 'System activities logged',
        icon: Shield,
        gradient: 'from-sky-500 to-cyan-600'
      },
    ]

    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="stat-card animate-fadeInUp" style={{ animationDelay: `${idx * 60}ms` }}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                <stat.icon size={18} className="text-white" />
              </div>
              <div className="min-w-0">
                <div className="stat-value text-xl truncate">{stat.value}</div>
                <div className="stat-label truncate">{stat.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // ── Users table ──
  const renderUsersTable = () => {
    const users = reportData?.users?.records || []
    const stats = reportData?.users?.stats || {}
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-gray-900">{stats.total || 0}</div>
            <div className="text-xs text-gray-500">Total</div>
          </div>
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-green-600">{stats.approved || 0}</div>
            <div className="text-xs text-gray-500">Approved</div>
          </div>
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-yellow-600">{stats.pending || 0}</div>
            <div className="text-xs text-gray-500">Pending</div>
          </div>
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-red-600">{stats.rejected || 0}</div>
            <div className="text-xs text-gray-500">Rejected</div>
          </div>
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-blue-600">{stats.active || 0}</div>
            <div className="text-xs text-gray-500">Active</div>
          </div>
        </div>
        <div className="table-container">
          <table className="min-w-full">
            <thead className="table-header">
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100/80">
              {users.map((user, idx) => (
                <tr key={user.id} className="table-row animate-fadeInUp" style={{ animationDelay: `${idx * 30}ms` }}>
                  <td className="table-cell font-semibold text-gray-900">{user.first_name} {user.last_name}</td>
                  <td className="table-cell text-gray-500 font-mono text-xs">{user.username}</td>
                  <td className="table-cell text-gray-500">{user.email}</td>
                  <td className="table-cell"><span className="badge badge-blue">{user.role}</span></td>
                  <td className="table-cell">
                    {user.approval_status === 'approved' ? (
                      <span className="badge badge-green"><CheckCircle size={12} /> Approved</span>
                    ) : user.approval_status === 'rejected' ? (
                      <span className="badge badge-red"><XCircle size={12} /> Rejected</span>
                    ) : (
                      <span className="badge badge-yellow"><Clock size={12} /> Pending</span>
                    )}
                  </td>
                  <td className="table-cell text-gray-500 text-xs">{user.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan="6" className="px-6 py-12 text-center text-gray-400">No users found matching filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // ── Patients table ──
  const renderPatientsTable = () => {
    const patients = reportData?.patients?.records || []
    const stats = reportData?.patients?.stats || {}
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-gray-900">{stats.total || 0}</div>
            <div className="text-xs text-gray-500">Total Patients</div>
          </div>
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-blue-600">{stats.male || 0}</div>
            <div className="text-xs text-gray-500">Male</div>
          </div>
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-pink-600">{stats.female || 0}</div>
            <div className="text-xs text-gray-500">Female</div>
          </div>
        </div>
        <div className="table-container">
          <table className="min-w-full">
            <thead className="table-header">
              <tr>
                <th>MRN</th>
                <th>Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Department</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100/80">
              {patients.map((p, idx) => (
                <tr key={p.id} className="table-row animate-fadeInUp" style={{ animationDelay: `${idx * 30}ms` }}>
                  <td className="table-cell font-mono text-xs text-gray-900">{p.mrn || '-'}</td>
                  <td className="table-cell font-semibold text-gray-900">{p.first_name} {p.last_name}</td>
                  <td className="table-cell text-gray-500">{p.age || '-'}</td>
                  <td className="table-cell"><span className="badge badge-blue">{p.gender || '-'}</span></td>
                  <td className="table-cell text-gray-500">{p.phone || '-'}</td>
                  <td className="table-cell text-gray-500">{p.department || '-'}</td>
                  <td className="table-cell text-gray-500 text-xs">{p.created_at ? new Date(p.created_at).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
              {patients.length === 0 && (
                <tr><td colSpan="7" className="px-6 py-12 text-center text-gray-400">No patients found matching filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // ── Appointments table ──
  const renderAppointmentsTable = () => {
    const appts = reportData?.appointments?.records || []
    const stats = reportData?.appointments?.stats || {}
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {[
            { label: 'Total', val: stats.total, color: 'text-gray-900' },
            { label: 'Completed', val: stats.completed, color: 'text-green-600' },
            { label: 'Confirmed', val: stats.confirmed, color: 'text-blue-600' },
            { label: 'Pending', val: stats.pending, color: 'text-yellow-600' },
            { label: 'Cancelled', val: stats.cancelled, color: 'text-red-600' },
            { label: 'No Show', val: stats.no_show, color: 'text-gray-500' },
          ].map((s, i) => (
            <div key={i} className="card p-3 text-center">
              <div className={`text-lg font-bold ${s.color}`}>{s.val || 0}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="table-container">
          <table className="min-w-full">
            <thead className="table-header">
              <tr>
                <th>Date</th>
                <th>Patient</th>
                <th>MRN</th>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Status</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100/80">
              {appts.map((a, idx) => (
                <tr key={a.id} className="table-row animate-fadeInUp" style={{ animationDelay: `${idx * 30}ms` }}>
                  <td className="table-cell text-gray-900 text-xs">{a.appointment_date ? new Date(a.appointment_date).toLocaleString() : '-'}</td>
                  <td className="table-cell font-semibold text-gray-900">{a.patient_first_name} {a.patient_last_name}</td>
                  <td className="table-cell font-mono text-xs text-gray-500">{a.mrn || '-'}</td>
                  <td className="table-cell text-gray-900">Dr. {a.doctor_first_name} {a.doctor_last_name}</td>
                  <td className="table-cell text-gray-500">{a.specialization || '-'}</td>
                  <td className="table-cell">
                    <span className={`badge ${a.status === 'completed' ? 'badge-green' : a.status === 'cancelled' ? 'badge-red' : a.status === 'confirmed' ? 'badge-blue' : 'badge-yellow'}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="table-cell text-gray-500 text-xs truncate max-w-[150px]">{a.reason || '-'}</td>
                </tr>
              ))}
              {appts.length === 0 && (
                <tr><td colSpan="7" className="px-6 py-12 text-center text-gray-400">No appointments found matching filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // ── Lab Results table ──
  const renderLabResultsTable = () => {
    const labs = reportData?.labResults?.records || []
    const stats = reportData?.labResults?.stats || {}
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'Total', val: stats.total, color: 'text-gray-900' },
            { label: 'Completed', val: stats.completed, color: 'text-green-600' },
            { label: 'Processing', val: stats.processing, color: 'text-blue-600' },
            { label: 'Ordered', val: stats.ordered, color: 'text-yellow-600' },
            { label: 'Sample Collected', val: stats.sample_collected, color: 'text-purple-600' },
          ].map((s, i) => (
            <div key={i} className="card p-3 text-center">
              <div className={`text-lg font-bold ${s.color}`}>{s.val || 0}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="table-container">
          <table className="min-w-full">
            <thead className="table-header">
              <tr>
                <th>Test Name</th>
                <th>Type</th>
                <th>Patient</th>
                <th>MRN</th>
                <th>Doctor</th>
                <th>Status</th>
                <th>Ordered</th>
                <th>Completed</th>
                <th>Results</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100/80">
              {labs.map((l, idx) => (
                <tr key={l.id} className="table-row animate-fadeInUp" style={{ animationDelay: `${idx * 30}ms` }}>
                  <td className="table-cell font-semibold text-gray-900">{l.test_name}</td>
                  <td className="table-cell text-gray-500">{l.test_type || '-'}</td>
                  <td className="table-cell text-gray-900">{l.patient_first_name} {l.patient_last_name}</td>
                  <td className="table-cell font-mono text-xs text-gray-500">{l.mrn || '-'}</td>
                  <td className="table-cell text-gray-900">Dr. {l.doctor_first_name} {l.doctor_last_name}</td>
                  <td className="table-cell">
                    <span className={`badge ${l.status === 'completed' ? 'badge-green' : l.status === 'processing' ? 'badge-blue' : l.status === 'sample_collected' ? 'badge-purple' : 'badge-yellow'}`}>
                      {l.status}
                    </span>
                  </td>
                  <td className="table-cell text-gray-500 text-xs">{l.ordered_date ? new Date(l.ordered_date).toLocaleDateString() : '-'}</td>
                  <td className="table-cell text-gray-500 text-xs">{l.completed_date ? new Date(l.completed_date).toLocaleDateString() : '-'}</td>
                  <td className="table-cell text-gray-500 text-xs truncate max-w-[120px]">{l.results || '-'}</td>
                </tr>
              ))}
              {labs.length === 0 && (
                <tr><td colSpan="9" className="px-6 py-12 text-center text-gray-400">No lab results found matching filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // ── Audit Logs table ──
  const renderAuditLogsTable = () => {
    const logs = reportData?.auditLogs?.records || []
    const stats = reportData?.auditLogs?.stats || {}
    const byAction = reportData?.auditLogs?.byAction || []
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-gray-900">{stats.total || 0}</div>
            <div className="text-xs text-gray-500">Total Entries</div>
          </div>
          {byAction.slice(0, 3).map((a, i) => (
            <div key={i} className="card p-3 text-center">
              <div className="text-lg font-bold text-blue-600">{a.count}</div>
              <div className="text-xs text-gray-500 truncate">{a.action}</div>
            </div>
          ))}
        </div>
        <div className="table-container">
          <table className="min-w-full">
            <thead className="table-header">
              <tr>
                <th>Action</th>
                <th>Table</th>
                <th>User</th>
                <th>Role</th>
                <th>IP Address</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100/80">
              {logs.map((log, idx) => (
                <tr key={log.id} className="table-row animate-fadeInUp" style={{ animationDelay: `${idx * 30}ms` }}>
                  <td className="table-cell"><span className="badge badge-blue">{log.action}</span></td>
                  <td className="table-cell text-gray-500">{log.table_name || '-'}</td>
                  <td className="table-cell font-semibold text-gray-900">{log.first_name ? `${log.first_name} ${log.last_name}` : 'System'}</td>
                  <td className="table-cell text-gray-500">{log.user_role || '-'}</td>
                  <td className="table-cell text-gray-500 font-mono text-xs">{log.ip_address || '-'}</td>
                  <td className="table-cell text-gray-500 text-xs">{log.created_at ? new Date(log.created_at).toLocaleString() : '-'}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr><td colSpan="6" className="px-6 py-12 text-center text-gray-400">No audit logs found matching filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // ── Render content based on active report type ──
  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin-slow mx-auto mb-4"></div>
            <p className="text-gray-500 font-medium">Loading report data...</p>
          </div>
        </div>
      )
    }

    switch (activeReport) {
      case 'overview':
        return (
          <div className="space-y-6">
            {renderOverviewStats()}
            {reportData?.users?.records?.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Users size={18} className="text-blue-500" /> Recent Users
                </h3>
                {renderUsersTable()}
              </div>
            )}
            {reportData?.appointments?.records?.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Calendar size={18} className="text-violet-500" /> Recent Appointments
                </h3>
                {renderAppointmentsTable()}
              </div>
            )}
          </div>
        )
      case 'users': return renderUsersTable()
      case 'patients': return renderPatientsTable()
      case 'appointments': return renderAppointmentsTable()
      case 'lab_results': return renderLabResultsTable()
      case 'audit_logs': return renderAuditLogsTable()
      default: return renderOverviewStats()
    }
  }

  return (
    <div className="p-6 lg:p-8 w-full animate-fadeInUp">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <BarChart3 size={20} className="text-white" />
            </div>
            Reports & Analytics
          </h1>
          <p className="page-subtitle">Generate, filter, and download real-time system reports</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn btn-md ${showFilters || hasActiveFilters ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Filter size={16} />
            Filters
            {hasActiveFilters && <span className="ml-1 w-2 h-2 rounded-full bg-white animate-pulse-soft" />}
          </button>
          <button onClick={fetchReportData} disabled={loading} className="btn btn-secondary btn-md">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            onClick={() => handleDownload('pdf')}
            disabled={downloading === 'pdf'}
            className="btn btn-md bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-500/20"
          >
            <Download size={16} />
            {downloading === 'pdf' ? 'Generating...' : 'PDF'}
          </button>
          <button
            onClick={() => handleDownload('excel')}
            disabled={downloading === 'excel'}
            className="btn btn-md bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-500/20"
          >
            <Download size={16} />
            {downloading === 'excel' ? 'Generating...' : 'Excel'}
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="card mb-6 p-5 animate-fadeInDown">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Filter size={14} /> Filter Report Data
            </h3>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                Clear All Filters
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {/* User Type */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">User Type</label>
              <select value={userType} onChange={(e) => setUserType(e.target.value)} className="select text-sm">
                <option value="">All Types</option>
                <option value="patient">Patient</option>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {/* Role */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="select text-sm">
                <option value="">All Roles</option>
                <option value="doctor">Doctor</option>
                <option value="nurse">Nurse</option>
                <option value="pharmacist">Pharmacist</option>
                <option value="lab_technician">Lab Technician</option>
                <option value="receptionist">Receptionist</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {/* Activity Type */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Activity Type</label>
              <select value={activityType} onChange={(e) => setActivityType(e.target.value)} className="select text-sm">
                <option value="">All Activities</option>
                <option value="create">Create</option>
                <option value="update">Update</option>
                <option value="delete">Delete</option>
                <option value="login">Login</option>
                <option value="logout">Logout</option>
                <option value="approve">Approve</option>
                <option value="reject">Reject</option>
              </select>
            </div>
            {/* Status */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="select text-sm">
                <option value="">All Statuses</option>
                {getStatusOptions().map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            {/* Start Date */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input text-sm" />
            </div>
            {/* End Date */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">End Date</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="input text-sm" />
            </div>
          </div>
          {hasActiveFilters && (
            <div className="mt-3 flex flex-wrap gap-2">
              {userType && <span className="badge badge-blue">{userType} <button onClick={() => setUserType('')} className="ml-1">&times;</button></span>}
              {role && <span className="badge badge-blue">{role} <button onClick={() => setRole('')} className="ml-1">&times;</button></span>}
              {activityType && <span className="badge badge-blue">{activityType} <button onClick={() => setActivityType('')} className="ml-1">&times;</button></span>}
              {status && <span className="badge badge-blue">{status} <button onClick={() => setStatus('')} className="ml-1">&times;</button></span>}
              {startDate && <span className="badge badge-blue">From: {startDate} <button onClick={() => setStartDate('')} className="ml-1">&times;</button></span>}
              {endDate && <span className="badge badge-blue">To: {endDate} <button onClick={() => setEndDate('')} className="ml-1">&times;</button></span>}
            </div>
          )}
        </div>
      )}

      {/* Report Type Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl shadow-sm border border-gray-100 mb-6">
        {reportTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => setActiveReport(type.id)}
            className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeReport === type.id
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <type.icon size={16} className="mr-2" />
            {type.title}
          </button>
        ))}
      </div>

      {/* Report Content */}
      {renderContent()}
    </div>
  )
}

export default Reports
