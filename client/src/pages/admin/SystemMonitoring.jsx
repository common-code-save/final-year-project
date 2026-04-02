import React, { useState, useEffect, useCallback } from 'react'
import { Monitor, Activity, Server, HardDrive, Cpu, Wifi, AlertTriangle, CheckCircle, Clock, RefreshCw } from 'lucide-react'
import { api } from '../../services/api'

const SystemMonitoring = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleString())
  const [monitoringData, setMonitoringData] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchMonitoringData = useCallback(async () => {
    setLoading(true)
    try {
      const result = await api.get('/admin/monitoring')
      if (result?.data) {
        setMonitoringData(result.data)
      }
    } catch (err) {
      console.error('Failed to fetch monitoring data:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMonitoringData()
  }, [fetchMonitoringData])

  const systemStats = [
    { title: 'Server Uptime', value: monitoringData?.serverUptime ? `${Math.floor(monitoringData.serverUptime / 3600)}h ${Math.floor((monitoringData.serverUptime % 3600) / 60)}m` : 'N/A', icon: Server, color: 'bg-green-500', status: 'healthy' },
    { title: 'Database', value: monitoringData?.database?.connected ? 'Connected' : 'Disconnected', icon: HardDrive, color: monitoringData?.database?.connected ? 'bg-green-500' : 'bg-red-500', status: monitoringData?.database?.connected ? 'healthy' : 'critical' },
    { title: 'Active Users', value: loading ? '...' : (monitoringData?.activeUsers || 0).toString(), icon: Activity, color: 'bg-purple-500', status: 'normal' },
    { title: 'Total Patients', value: loading ? '...' : (monitoringData?.tableStats?.patients || 0).toString(), icon: Activity, color: 'bg-blue-500', status: 'normal' },
    { title: 'Total Appointments', value: loading ? '...' : (monitoringData?.tableStats?.appointments || 0).toString(), icon: Activity, color: 'bg-teal-500', status: 'normal' },
    { title: 'Audit Log Entries', value: loading ? '...' : (monitoringData?.tableStats?.audit_logs || 0).toString(), icon: Monitor, color: 'bg-amber-500', status: 'normal' },
  ]

  const serverLogs = [
    { id: 1, timestamp: '2024-01-15 14:32:01', level: 'INFO', message: 'User admin logged in successfully', service: 'Auth' },
    { id: 2, timestamp: '2024-01-15 14:30:45', level: 'WARN', message: 'High memory usage detected on worker-2', service: 'System' },
    { id: 3, timestamp: '2024-01-15 14:28:12', level: 'INFO', message: 'Database backup completed', service: 'Database' },
    { id: 4, timestamp: '2024-01-15 14:25:33', level: 'ERROR', message: 'Failed to connect to external API', service: 'Integration' },
    { id: 5, timestamp: '2024-01-15 14:22:10', level: 'INFO', message: 'Scheduled maintenance task completed', service: 'Scheduler' },
    { id: 6, timestamp: '2024-01-15 14:20:00', level: 'INFO', message: 'Cache cleared successfully', service: 'Cache' },
  ]

  const services = [
    { name: 'Web Server', status: 'running', uptime: '15d 4h 32m', port: 5000 },
    { name: 'Database Server', status: 'running', uptime: '15d 4h 30m', port: 3306 },
    { name: 'Authentication Service', status: 'running', uptime: '15d 4h 32m', port: 5000 },
    { name: 'File Storage', status: 'running', uptime: '15d 4h 28m', port: 5000 },
    { name: 'Email Service', status: 'stopped', uptime: '0d 0h 0m', port: 587 },
    { name: 'Backup Service', status: 'running', uptime: '2d 12h 15m', port: 0 },
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy': return 'text-green-600'
      case 'normal': return 'text-blue-600'
      case 'warning': return 'text-yellow-600'
      case 'critical': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getLogLevelColor = (level) => {
    switch (level) {
      case 'INFO': return 'bg-blue-100 text-blue-800'
      case 'WARN': return 'bg-yellow-100 text-yellow-800'
      case 'ERROR': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getServiceStatusColor = (status) => {
    switch (status) {
      case 'running': return 'bg-green-100 text-green-800'
      case 'stopped': return 'bg-red-100 text-red-800'
      case 'degraded': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const handleRefresh = () => {
    setLastUpdated(new Date().toLocaleString())
    fetchMonitoringData()
  }

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {systemStats.map((stat) => (
          <div key={stat.title} className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                </div>
              </div>
              <div className={`text-sm font-medium ${getStatusColor(stat.status)}`}>
                {stat.status === 'healthy' && <CheckCircle className="h-5 w-5" />}
                {stat.status === 'warning' && <AlertTriangle className="h-5 w-5" />}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Services Status */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Service Status</h3>
        </div>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Uptime</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Port</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {services.map((service) => (
                  <tr key={service.name} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{service.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getServiceStatusColor(service.status)}`}>
                        {service.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{service.uptime}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{service.port || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )

  const renderLogs = () => (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">System Logs</h3>
      </div>
      <div className="p-6">
        <div className="space-y-3">
          {serverLogs.map((log) => (
            <div key={log.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <Clock className="h-4 w-4 text-gray-400 mt-0.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded ${getLogLevelColor(log.level)}`}>
                    {log.level}
                  </span>
                  <span className="text-xs text-gray-400">{log.service}</span>
                  <span className="text-xs text-gray-400">{log.timestamp}</span>
                </div>
                <p className="mt-1 text-sm text-gray-700">{log.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">System Monitoring</h1>
          <p className="text-sm text-gray-500">Last updated: {lastUpdated}</p>
        </div>
        <button
          onClick={handleRefresh}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </button>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {['overview', 'logs'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-violet-500 text-violet-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'logs' && renderLogs()}
        </div>
      </div>
    </div>
  )
}

export default SystemMonitoring
