import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Calendar, FileText, Activity, TrendingUp, Clock, CheckCircle, XCircle, RefreshCw, Stethoscope, TestTube, Pill, Building } from 'lucide-react'
import { api } from '../../services/api'

const AdminDashboard = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [recentActivities, setRecentActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [activitiesLoading, setActivitiesLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDashboardData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await api.get('/admin/dashboard-stats')
      if (result?.data) {
        setStats(result.data)
      }
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchActivities = useCallback(async () => {
    setActivitiesLoading(true)
    try {
      const result = await api.get('/activities', { params: { limit: 8 } })
      if (result?.data?.activities) {
        setRecentActivities(result.data.activities)
      }
    } catch (err) {
      console.error('Failed to fetch activities:', err)
    } finally {
      setActivitiesLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
    fetchActivities()
    const activityInterval = setInterval(fetchActivities, 60000)
    return () => clearInterval(activityInterval)
  }, [fetchDashboardData, fetchActivities])

  const getTimeAgo = (timestamp) => {
    const now = new Date()
    const then = new Date(timestamp)
    const seconds = Math.floor((now - then) / 1000)
    if (seconds < 60) return 'Just now'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes} min${minutes > 1 ? 's' : ''} ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    const days = Math.floor(hours / 24)
    return `${days} day${days > 1 ? 's' : ''} ago`
  }

  const statsCards = [
    {
      title: 'Total Users',
      value: loading ? '...' : (stats?.users?.total || 0).toLocaleString(),
      icon: Users,
      gradient: 'from-blue-500 to-indigo-600',
      shadow: 'shadow-blue-500/25',
      description: `${stats?.users?.newThisWeek || 0} new this week`,
      route: '/users'
    },
    {
      title: 'Total Patients',
      value: loading ? '...' : (stats?.patients?.total || 0).toLocaleString(),
      icon: Stethoscope,
      gradient: 'from-emerald-500 to-teal-600',
      shadow: 'shadow-emerald-500/25',
      description: 'Registered patients',
      route: '/patients'
    },
    {
      title: 'Appointments Today',
      value: loading ? '...' : (stats?.appointments?.today || 0).toLocaleString(),
      icon: Calendar,
      gradient: 'from-violet-500 to-purple-600',
      shadow: 'shadow-violet-500/25',
      description: `${stats?.appointments?.total || 0} total`,
      route: '/appointments'
    },
    {
      title: 'Lab Tests',
      value: loading ? '...' : (stats?.labTests?.total || 0).toLocaleString(),
      icon: TestTube,
      gradient: 'from-amber-500 to-orange-600',
      shadow: 'shadow-amber-500/25',
      description: `${stats?.labTests?.completed || 0} completed`,
      route: '/audit-logs'
    }
  ]

  const approvalCards = [
    {
      label: 'Pending Approval',
      count: loading ? '...' : stats?.users?.byApprovalStatus?.pending || 0,
      icon: Clock,
      color: 'from-blue-400 to-blue-600',
      filter: 'pending'
    },
    {
      label: 'Approved Users',
      count: loading ? '...' : stats?.users?.byApprovalStatus?.approved || 0,
      icon: CheckCircle,
      color: 'from-blue-400 to-blue-600',
      filter: 'approved'
    },
    {
      label: 'Rejected Users',
      count: loading ? '...' : stats?.users?.byApprovalStatus?.rejected || 0,
      icon: XCircle,
      color: 'from-blue-400 to-blue-600',
      filter: 'rejected'
    }
  ]

  const quickActions = [
    { label: 'Add User', icon: Users, route: '/users', gradient: 'from-blue-500 to-blue-600' },
    { label: 'View Patients', icon: Stethoscope, route: '/patients', gradient: 'from-emerald-500 to-teal-600' },
    { label: 'Audit Logs', icon: FileText, route: '/audit-logs', gradient: 'from-violet-500 to-purple-600' },
    { label: 'Inventory', icon: Activity, route: '/inventory', gradient: 'from-amber-500 to-orange-600' }
  ]

  const getActivityColor = (color) => {
    const colors = {
      emerald: 'bg-emerald-50 text-emerald-600',
      blue: 'bg-blue-50 text-blue-600',
      violet: 'bg-violet-50 text-violet-600',
      amber: 'bg-amber-50 text-amber-600',
      rose: 'bg-rose-50 text-rose-600',
      teal: 'bg-teal-50 text-teal-600',
      sky: 'bg-sky-50 text-sky-600'
    }
    return colors[color] || colors.blue
  }

  return (
    <div className="space-y-8 animate-fadeIn w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome to the Medical Record System admin panel</p>
        </div>
        <button
          onClick={() => { fetchDashboardData(); fetchActivities(); }}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
          <span className="text-sm text-gray-600">Refresh</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-red-700 text-sm">Failed to load dashboard data: {error}</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => (
          <button
            key={stat.title}
            onClick={() => navigate(stat.route)}
            className="text-left bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-gray-200 transition-all duration-200 group"
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-lg ${stat.shadow} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-500 truncate">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{stat.value}</p>
                <p className="text-xs text-gray-400 mt-1">{stat.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* User Approval Overview */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">User Approval Overview</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {approvalCards.map((card) => (
            <button
              key={card.label}
              onClick={() => navigate(`/users?filter=${card.filter}`)}
              className="flex items-center gap-4 p-4 rounded-xl bg-blue-50/50 border border-blue-200/40 hover:border-blue-300 hover:shadow-md transition-all duration-200"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-md`}>
                <card.icon className="h-6 w-6 text-white" />
              </div>
              <div className="text-left">
                <p className="text-2xl font-bold text-gray-900">{card.count}</p>
                <p className="text-sm text-gray-500">{card.label}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Activity - from database */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between p-6 pb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            <button
              onClick={() => navigate('/audit-logs')}
              className="text-sm text-indigo-600 hover:text-indigo-800 font-semibold transition-colors hover:underline underline-offset-2"
            >
              View all &rarr;
            </button>
          </div>
          <div className="px-6 pb-6">
            {activitiesLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 text-gray-300 animate-spin" />
              </div>
            ) : recentActivities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Activity className="h-8 w-8 text-gray-200 mb-2" />
                <p className="text-sm text-gray-400">No recent activities found</p>
              </div>
            ) : (
              <div className="space-y-1">
                {recentActivities.map((activity, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                    <div className={`w-9 h-9 rounded-lg ${getActivityColor(activity.color)} flex items-center justify-center flex-shrink-0`}>
                      <Activity className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 truncate">{activity.action}</p>
                      <p className="text-xs text-gray-400">{getTimeAgo(activity.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => navigate(action.route)}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-white font-medium hover:opacity-90 transition-opacity"
                style={{ background: `linear-gradient(135deg, var(--tw-gradient-stops))` }}
              >
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${action.gradient} flex items-center justify-center shadow-md`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-gray-800 font-medium">{action.label}</span>
              </button>
            ))}
          </div>

          {/* System Overview */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">System Overview</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Prescriptions</span>
                <span className="font-semibold text-gray-900">{loading ? '...' : stats?.prescriptions?.total || 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Departments</span>
                <span className="font-semibold text-gray-900">{loading ? '...' : stats?.departments?.total || 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Inventory Items</span>
                <span className="font-semibold text-gray-900">{loading ? '...' : stats?.inventory?.total || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
