import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { FileText, Search, RefreshCw, Clock, User, Activity, AlertCircle, Download, Filter, ChevronLeft, ChevronRight, Shield } from 'lucide-react'
import { api } from '../../services/api'

const AuditLogs = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterAction, setFilterAction] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalLogs, setTotalLogs] = useState(0)
  const [stats, setStats] = useState(null)
  const limit = 20

  const fetchLogs = useCallback(async (page = 1, search = '', action = 'all') => {
    setLoading(true)
    setError(null)
    try {
      const params = { page, limit }
      if (search) params.search = search
      if (action !== 'all') params.action = action

      const result = await api.get('/admin/activity', { params })
      if (result?.data) {
        setLogs(result.data.logs || [])
        if (result.data.pagination) {
          setTotalPages(result.data.pagination.pages || 1)
          setTotalLogs(result.data.pagination.total || 0)
        }
        if (result.data.stats) {
          setStats(result.data.stats)
        }
      }
    } catch (err) {
      console.error('Failed to fetch audit logs:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchStats = useCallback(async () => {
    try {
      const result = await api.get('/admin/activity/stats')
      if (result?.data) {
        setStats(result.data)
      }
    } catch (err) {
      console.error('Failed to fetch audit log stats:', err)
    }
  }, [])

  useEffect(() => {
    fetchLogs(currentPage, searchTerm, filterAction)
  }, [currentPage, fetchLogs])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  useEffect(() => {
    const action = searchParams.get('action')
    if (action) {
      setFilterAction(action)
      setCurrentPage(1)
      fetchLogs(1, '', action)
    }
  }, [searchParams, fetchLogs])

  const handleSearch = (e) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchLogs(1, searchTerm, filterAction)
  }

  const handleFilterChange = (action) => {
    setFilterAction(action)
    setCurrentPage(1)
    fetchLogs(1, searchTerm, action)
  }

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'N/A'
    const date = new Date(timestamp)
    return date.toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    })
  }

  const getActionColor = (action) => {
    const a = action?.toUpperCase() || ''
    if (a.includes('CREATE') || a.includes('REGISTER')) return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    if (a.includes('UPDATE') || a.includes('APPROVE')) return 'bg-blue-50 text-blue-700 border-blue-200'
    if (a.includes('DELETE') || a.includes('REJECT')) return 'bg-red-50 text-red-700 border-red-200'
    if (a.includes('LOGIN') || a.includes('LOGOUT')) return 'bg-violet-50 text-violet-700 border-violet-200'
    if (a.includes('RESET_PASSWORD')) return 'bg-orange-50 text-orange-700 border-orange-200'
    if (a.includes('ROLE_CHANGE')) return 'bg-indigo-50 text-indigo-700 border-indigo-200'
    if (a.includes('ACTIVATE') || a.includes('DEACTIVATE')) return 'bg-amber-50 text-amber-700 border-amber-200'
    return 'bg-gray-50 text-gray-700 border-gray-200'
  }

  const getActionIcon = (action) => {
    const a = action?.toUpperCase() || ''
    if (a.includes('CREATE') || a.includes('REGISTER')) return '+'
    if (a.includes('UPDATE') || a.includes('APPROVE')) return '✓'
    if (a.includes('DELETE') || a.includes('REJECT')) return '-'
    if (a.includes('LOGIN')) return '→'
    if (a.includes('RESET_PASSWORD')) return '🔑'
    if (a.includes('ROLE_CHANGE')) return '⚡'
    if (a.includes('ACTIVATE')) return '↑'
    if (a.includes('DEACTIVATE')) return '↓'
    return '•'
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1>
          <p className="text-sm text-gray-500 mt-1">
            {totalLogs > 0 ? `${totalLogs} total entries recorded` : 'Track system events and user activities'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 text-gray-600 hover:text-gray-900 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm"
          >
            Dashboard
          </button>
          <button
            onClick={() => { fetchLogs(currentPage, searchTerm, filterAction); fetchStats(); }}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatCard label="Total Logs" value={stats.total || totalLogs} icon={FileText} color="bg-blue-500" />
          <StatCard label="Creates" value={stats.byAction?.filter?.(a => a.action?.includes('CREATE'))?.reduce?.((s, a) => s + a.count, 0) || stats.byAction?.CREATE || 0} icon={Activity} color="bg-emerald-500" />
          <StatCard label="Updates" value={stats.byAction?.filter?.(a => a.action?.includes('UPDATE'))?.reduce?.((s, a) => s + a.count, 0) || stats.byAction?.UPDATE || 0} icon={Activity} color="bg-blue-500" />
          <StatCard label="Deletes" value={stats.byAction?.filter?.(a => a.action?.includes('DELETE'))?.reduce?.((s, a) => s + a.count, 0) || stats.byAction?.DELETE || 0} icon={Activity} color="bg-red-500" />
          <StatCard label="Status Changes" value={(stats.byAction?.ACTIVATE || 0) + (stats.byAction?.DEACTIVATE || 0) + (stats.byAction?.ROLE_CHANGE || 0) + (stats.byAction?.RESET_PASSWORD || 0)} icon={Shield} color="bg-amber-500" />
        </div>
      )}

      {/* Filters */}
      <form onSubmit={handleSearch} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search logs by action, user, or table..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-4 w-4 text-gray-400" />
            {['all', 'CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'REJECT', 'ROLE_CHANGE', 'RESET_PASSWORD', 'ACTIVATE', 'DEACTIVATE'].map((action) => (
              <button
                key={action}
                type="button"
                onClick={() => handleFilterChange(action)}
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                  filterAction === action
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {action === 'all' ? 'All' : action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            Search
          </button>
        </div>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="h-8 w-8 text-gray-300 animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <FileText className="h-12 w-12 text-gray-200 mb-3" />
            <p className="text-gray-500 font-medium">No audit logs found</p>
            {searchTerm && <p className="text-gray-400 text-sm mt-1">Try adjusting your search criteria</p>}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Table</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Record ID</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${getActionColor(log.action)}`}>
                            {getActionIcon(log.action)}
                          </div>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getActionColor(log.action)}`}>
                            {log.action}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {log.user ? (
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                              {log.user.first_name?.[0]}{log.user.last_name?.[0]}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{log.user.first_name} {log.user.last_name}</p>
                              <p className="text-xs text-gray-400 capitalize">{log.user.role?.replace('_', ' ')}</p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">System</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">{log.table_name || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{log.record_id || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Clock className="h-3.5 w-3.5 text-gray-400" />
                          {formatTimestamp(log.created_at)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Showing {((currentPage - 1) * limit) + 1} to {Math.min(currentPage * limit, totalLogs)} of {totalLogs} entries
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-4 w-4 text-gray-600" />
                  </button>
                  <span className="text-sm text-gray-600 px-3">Page {currentPage} of {totalPages}</span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-4 w-4 text-gray-600" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
    <div className="flex items-center gap-3">
      <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  </div>
)

export default AuditLogs
