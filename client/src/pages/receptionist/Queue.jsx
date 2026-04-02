import React, { useState, useEffect } from 'react'
import { List, RefreshCw, CheckCircle, Clock, AlertTriangle, Phone } from 'lucide-react'
import { api } from '../../services/api'

const Queue = () => {
  const [queue, setQueue] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => { fetchQueue() }, [])

  const fetchQueue = async () => {
    try {
      setLoading(true)
      const result = await api.get('/reception/queue', { params: { status: filterStatus || undefined } })
      if (result?.data) {
        setQueue(result.data.queue || [])
        setStats(result.data.stats)
      }
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.patch(`/reception/queue/${id}/status`, { status })
      setSuccessMessage(`Patient status updated to ${status}`)
      setTimeout(() => setSuccessMessage(''), 3000)
      fetchQueue()
    } catch (err) { alert('Error: ' + err.message) }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'waiting': return 'bg-yellow-100 text-yellow-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'completed': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'emergency': return 'bg-red-100 text-red-800 border-red-200'
      case 'urgent': return 'bg-orange-100 text-orange-800 border-orange-200'
      default: return 'bg-gray-50 text-gray-600 border-gray-200'
    }
  }

  const getPatientName = (item) => {
    if (item.patient_id?.first_name) return `${item.patient_id.first_name} ${item.patient_id.last_name || ''}`.trim()
    if (item.patient_id?.user_id?.first_name) return `${item.patient_id.user_id.first_name} ${item.patient_id.user_id.last_name}`
    return 'Unknown'
  }

  const getDoctorName = (item) => {
    if (item.doctor_id?.first_name) return `Dr. ${item.doctor_id.first_name} ${item.doctor_id.last_name}`
    return 'Not assigned'
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin mx-auto"></div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Patient Queue</h1>
        <div className="flex gap-3">
          <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setTimeout(fetchQueue, 100) }}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm">
            <option value="">All Status</option>
            <option value="waiting">Waiting</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <button onClick={fetchQueue} className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" /> <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total', value: stats.total, color: 'bg-gray-500' },
            { label: 'Waiting', value: stats.waiting, color: 'bg-yellow-500' },
            { label: 'In Progress', value: stats.in_progress, color: 'bg-blue-500' },
            { label: 'Completed', value: stats.completed, color: 'bg-green-500' },
            { label: 'Urgent', value: stats.urgent, color: 'bg-orange-500' },
            { label: 'Emergency', value: stats.emergency, color: 'bg-red-500' },
          ].map(s => (
            <div key={s.label} className="bg-white shadow rounded-lg p-4">
              <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center mb-2`}>
                <span className="text-white text-sm font-bold">{s.value}</span>
              </div>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        {queue.map((item) => (
          <div key={item._id} className={`bg-white shadow rounded-lg p-4 border-l-4 ${item.priority === 'emergency' ? 'border-l-red-500' : item.priority === 'urgent' ? 'border-l-orange-500' : 'border-l-teal-500'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-teal-100 flex items-center justify-center">
                  <span className="text-2xl font-bold text-teal-700">#{item.queue_number}</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{getPatientName(item)}</p>
                  <p className="text-sm text-gray-500">{getDoctorName(item)}</p>
                  <p className="text-xs text-gray-400">
                    <Clock className="inline h-3 w-3 mr-1" />
                    Checked in: {new Date(item.check_in_time).toLocaleTimeString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {item.priority !== 'normal' && (
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(item.priority)}`}>
                    {item.priority === 'emergency' && <AlertTriangle className="inline h-3 w-3 mr-1" />}
                    {item.priority}
                  </span>
                )}
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(item.status)}`}>
                  {item.status.replace('_', ' ')}
                </span>
                <div className="flex gap-1">
                  {item.status === 'waiting' && (
                    <button onClick={() => handleStatusUpdate(item._id, 'in_progress')}
                      className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700">Call</button>
                  )}
                  {item.status === 'in_progress' && (
                    <button onClick={() => handleStatusUpdate(item._id, 'completed')}
                      className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700">Complete</button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        {queue.length === 0 && (
          <div className="bg-white shadow rounded-lg p-16 text-center">
            <List className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No patients in queue</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Queue
