import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserPlus,
  Edit,
  Trash2,
  Key,
  Shield,
  ShieldCheck,
  FileText,
  Activity,
  TestTube,
  Eye,
  Search,
  BarChart3,
  AlertTriangle,
  LogIn,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  Upload,
  Settings,
  Building2,
  RefreshCw,
  Zap,
  TrendingUp,
  Clock,
  MoreHorizontal,
  ArrowUpRight,
  Bell,
  Calendar,
  Stethoscope,
  HeartPulse,
  Microscope,
  Pill,
  UserCircle,
  Server,
  HardDrive,
  CreditCard,
  ClipboardList,
  CalendarCheck,
  ClipboardEdit
} from 'lucide-react';
import logo from '../../assets/logo.png';
import { ActorCard, ActorDetailModal } from '../../components/common/ActorCard';
import activityService from '../../services/activityService';
import { api } from '../../services/api';

const colorMap = {
  emerald: { bg: 'bg-emerald-500', light: 'bg-emerald-50' },
  blue: { bg: 'bg-blue-500', light: 'bg-blue-50' },
  violet: { bg: 'bg-violet-500', light: 'bg-violet-50' },
  amber: { bg: 'bg-amber-500', light: 'bg-amber-50' },
  rose: { bg: 'bg-rose-500', light: 'bg-rose-50' },
  teal: { bg: 'bg-teal-500', light: 'bg-teal-50' },
  sky: { bg: 'bg-sky-500', light: 'bg-sky-50' },
  red: { bg: 'bg-red-500', light: 'bg-red-50' }
};

const typeIconMap = {
  user_management: Users,
  registration: UserPlus,
  appointment: CalendarCheck,
  billing: CreditCard,
  dispensing: Pill,
  prescription: ClipboardList,
  alert: AlertTriangle,
  lab_test: TestTube,
  vitals: Stethoscope,
  record: FileText,
  diagnosis: ClipboardEdit,
  system: Settings
};

function getTimeAgo(timestamp) {
  const now = new Date();
  const then = new Date(timestamp);
  const seconds = Math.floor((now - then) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min${minutes > 1 ? 's' : ''} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  return then.toLocaleDateString();
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('week');
  const [selectedRole, setSelectedRole] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [recentActivities, setRecentActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [activitiesError, setActivitiesError] = useState(null);
  const [userStats, setUserStats] = useState({
    totalUsers: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });
  const [statsLoading, setStatsLoading] = useState(true);

  const fetchDashboardStats = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const result = await api.get('/admin/dashboard-stats');
      if (result?.data) {
        setDashboardData(result.data);
        setUserStats({
          totalUsers: result.data.users?.total || 0,
          pending: result.data.users?.byApprovalStatus?.pending || 0,
          approved: result.data.users?.byApprovalStatus?.approved || 0,
          rejected: result.data.users?.byApprovalStatus?.rejected || 0
        });
      }
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
    } finally {
      setDashboardLoading(false);
      setStatsLoading(false);
    }
  }, []);

  const fetchActivities = useCallback(async () => {
    setActivitiesError(null);
    try {
      const data = await activityService.getRecentActivities(8);
      const now = Date.now();
      const twentyFourHours = 24 * 60 * 60 * 1000;
      const filtered = (data?.activities || []).filter(
        a => now - new Date(a.timestamp).getTime() < twentyFourHours
      );
      setRecentActivities(filtered);
    } catch (err) {
      setActivitiesError(err.message);
    } finally {
      setActivitiesLoading(false);
    }
  }, []);

  useEffect(() => {
    setActivitiesLoading(true);
    fetchActivities();
    const interval = setInterval(fetchActivities, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchActivities]);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  const handleActorClick = (role) => {
    setSelectedRole(role);
    setShowRoleModal(true);
  };

  // --- Real Database Stats ---
  const stats = [
    {
      title: 'Total Users',
      value: statsLoading ? '...' : userStats.totalUsers.toLocaleString(),
      icon: Users,
      gradient: 'from-blue-500 to-indigo-600',
      description: `${dashboardData?.users?.newThisWeek || 0} new this week`
    },
    {
      title: 'Total Patients',
      value: dashboardLoading ? '...' : (dashboardData?.patients?.total || 0).toLocaleString(),
      icon: Stethoscope,
      gradient: 'from-emerald-500 to-teal-600',
      description: 'Registered patients'
    },
    {
      title: 'Appointments Today',
      value: dashboardLoading ? '...' : (dashboardData?.appointments?.today || 0).toLocaleString(),
      icon: Calendar,
      gradient: 'from-amber-500 to-orange-600',
      description: `${dashboardData?.appointments?.total || 0} total`
    },
    {
      title: 'Lab Tests',
      value: dashboardLoading ? '...' : (dashboardData?.labTests?.total || 0).toLocaleString(),
      icon: TestTube,
      gradient: 'from-violet-500 to-purple-600',
      description: `${dashboardData?.labTests?.completed || 0} completed`
    }
  ];

  const systemAlerts = [
    { type: 'warning', message: 'Database backup scheduled in 2 hours', time: 'Now', icon: AlertTriangle, color: 'bg-amber-50 border-amber-200 text-amber-800' },
    { type: 'info', message: 'System update available', time: '1 hour ago', icon: Bell, color: 'bg-blue-50 border-blue-200 text-blue-800' },
    { type: 'error', message: 'Low disk space on server', time: '2 hours ago', icon: AlertCircle, color: 'bg-red-50 border-red-200 text-red-800' },
    { type: 'success', message: 'All systems operational', time: '3 hours ago', icon: CheckCircle, color: 'bg-emerald-50 border-emerald-200 text-emerald-800' }
  ];

  // --- Clinic Overview Data ---
  const clinicOverview = {
    name: 'University of Gondar Student Clinic',
    address: 'University of Gondar, College of Medicine and Health Sciences',
    phone: '+251 581 110 204',
    email: 'clinic@uog.edu.et',
    operatingHours: 'Monday - Friday: 8:00 AM - 5:00 PM',
    emergencyHours: '24/7 Emergency Services Available',
    services: ['General Consultation', 'Laboratory Services', 'Pharmacy', 'Vital Signs Monitoring', 'Student Health Check-ups', 'Vaccinations', 'Mental Health Support'],
    departments: ['General Medicine', 'Laboratory', 'Pharmacy', 'Nursing', 'Administration']
  };

  const roleDistribution = [
    { role: 'Administrators', count: dashboardData?.users?.byRole?.admin || 0, icon: Shield, color: 'bg-violet-500', path: '/users' },
    { role: 'Doctors', count: dashboardData?.users?.byRole?.doctor || 0, icon: Stethoscope, color: 'bg-blue-500', path: '/users' },
    { role: 'Nurses', count: dashboardData?.users?.byRole?.nurse || 0, icon: HeartPulse, color: 'bg-rose-500', path: '/users' },
    { role: 'Lab Technicians', count: dashboardData?.users?.byRole?.lab_technician || 0, icon: Microscope, color: 'bg-amber-500', path: '/users' },
    { role: 'Pharmacists', count: dashboardData?.users?.byRole?.pharmacist || 0, icon: Pill, color: 'bg-sky-500', path: '/users' },
    { role: 'Receptionists', count: dashboardData?.users?.byRole?.receptionist || 0, icon: UserCircle, color: 'bg-teal-500', path: '/users' },
    { role: 'Patients', count: dashboardData?.patients?.total || 0, icon: Users, color: 'bg-emerald-500', path: '/patients' }
  ];

  const systemHealth = [
    { label: 'Server Status', value: 'Online', status: 'healthy', icon: Server },
    { label: 'Database', value: 'Connected', status: 'healthy', icon: HardDrive },
    { label: 'API Services', value: 'Running', status: 'healthy', icon: Zap },
    { label: 'Last Backup', value: '2 hours ago', status: 'warning', icon: RefreshCw }
  ];

  const quickActions = [
    { label: 'User Management', icon: Users, path: '/users', color: 'from-blue-500 to-indigo-600' },
    { label: 'Patient Records', icon: HeartPulse, path: '/patients', color: 'from-emerald-500 to-teal-600' },
    { label: 'Appointments', icon: Calendar, path: '/appointments', color: 'from-amber-500 to-orange-600' },
    { label: 'Reports & Analytics', icon: BarChart3, path: '/reports', color: 'from-rose-500 to-pink-600' },
    { label: 'System Settings', icon: Settings, path: '/config', color: 'from-gray-500 to-slate-600' },
    { label: 'Audit Logs', icon: FileText, path: '/audit-logs', color: 'from-violet-500 to-purple-600' }
  ];

  // --- Render Overview ---
  const renderOverview = () => (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="animate-fadeInUp group relative bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 overflow-hidden"
          >
            {/* Gradient accent */}
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.gradient}`} />

            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 tracking-tight">{stat.value}</p>
                <p className="text-xs text-gray-400">{stat.description}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* User Approval Overview */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <Users className="h-4 w-4 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900">User Approval Overview</h3>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/users?filter=pending')}
            className="flex items-center gap-4 p-4 rounded-xl bg-amber-50/50 border border-amber-200/40 hover:border-amber-300 hover:shadow-md transition-all duration-200"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-md">
              <Clock className="h-6 w-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-2xl font-bold text-gray-900">{statsLoading ? '...' : userStats.pending}</p>
              <p className="text-sm text-gray-500">Pending Approval</p>
            </div>
          </button>
          <button
            onClick={() => navigate('/users?filter=approved')}
            className="flex items-center gap-4 p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/40 hover:border-emerald-300 hover:shadow-md transition-all duration-200"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-md">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-2xl font-bold text-gray-900">{statsLoading ? '...' : userStats.approved}</p>
              <p className="text-sm text-gray-500">Approved Users</p>
            </div>
          </button>
          <button
            onClick={() => navigate('/users?filter=rejected')}
            className="flex items-center gap-4 p-4 rounded-xl bg-red-50/50 border border-red-200/40 hover:border-red-300 hover:shadow-md transition-all duration-200"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center shadow-md">
              <XCircle className="h-6 w-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-2xl font-bold text-gray-900">{statsLoading ? '...' : userStats.rejected}</p>
              <p className="text-sm text-gray-500">Rejected Users</p>
            </div>
          </button>
        </div>
      </div>

      {/* Clinic Overview + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Clinic Overview */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <Building2 className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900">Clinic Overview</h3>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <h4 className="font-bold text-gray-900">{clinicOverview.name}</h4>
              <p className="text-sm text-gray-500 mt-1">{clinicOverview.address}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center space-x-2 text-gray-600">
                <Clock className="h-4 w-4 text-gray-400" />
                <span>{clinicOverview.operatingHours}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <AlertCircle className="h-4 w-4 text-red-400" />
                <span>{clinicOverview.emergencyHours}</span>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Departments</p>
              <div className="flex flex-wrap gap-2">
                {clinicOverview.departments.map((dept) => (
                  <span key={dept} className="px-2.5 py-1 bg-violet-50 text-violet-700 text-xs font-medium rounded-lg">
                    {dept}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Services Offered</p>
              <div className="flex flex-wrap gap-2">
                {clinicOverview.services.map((service) => (
                  <span key={service} className="px-2.5 py-1 bg-gray-50 text-gray-600 text-xs font-medium rounded-lg border border-gray-100">
                    {service}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900">Quick Actions</h3>
          </div>
          <div className="p-5 grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => navigate(action.path)}
                className="flex items-center space-x-3 p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all duration-200 group"
              >
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${action.color} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-200`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* System Health + Role Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Health */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
              <CheckCircle className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900">System Health</h3>
          </div>
          <div className="p-5 space-y-3">
            {systemHealth.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center space-x-3">
                  <item.icon className="h-5 w-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">{item.value}</span>
                  <div className={`w-2.5 h-2.5 rounded-full ${item.status === 'healthy' ? 'bg-emerald-500' : item.status === 'warning' ? 'bg-amber-500' : 'bg-red-500'}`} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Role Distribution */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <Users className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900">Role Distribution</h3>
          </div>
          <div className="p-5 space-y-3">
            {roleDistribution.map((item, idx) => (
              <div
                key={idx}
                onClick={() => navigate(item.path)}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 cursor-pointer transition-colors duration-200"
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-lg ${item.color} flex items-center justify-center`}>
                    <item.icon className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{item.role}</span>
                </div>
                <span className="text-lg font-bold text-gray-900">{item.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Actor Cards Section - THE MAIN FEATURE */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">System Actors</h2>
            <p className="text-sm text-gray-500">Click on any role to view details and manage functions</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 stagger-children">
          {['admin', 'doctor', 'nurse', 'lab_technician', 'pharmacist', 'patient'].map((role) => (
            <div key={role} className="animate-fadeInUp">
              <ActorCard role={role} onClick={handleActorClick} />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Grid: Activities + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                <Activity className="h-4 w-4 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900">Recent Activity</h3>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-xs text-gray-400">Last 24 hours</span>
              <button
                onClick={fetchActivities}
                disabled={activitiesLoading}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-200 disabled:opacity-50"
                title="Refresh"
              >
                <RefreshCw className={`h-4 w-4 text-gray-400 ${activitiesLoading ? 'animate-spin' : ''}`} />
              </button>
              <button onClick={() => navigate('/audit-logs')} className="text-xs text-violet-600 hover:text-violet-700 font-medium">View All</button>
            </div>
          </div>
          <div className="p-4 space-y-2">
            {activitiesLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 text-gray-300 animate-spin" />
              </div>
            ) : activitiesError ? (
              <div className="flex items-center justify-center py-8 space-x-2">
                <AlertTriangle className="h-5 w-5 text-amber-400" />
                <p className="text-sm text-gray-500">Failed to load activities</p>
              </div>
            ) : recentActivities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 space-y-2">
                <Activity className="h-8 w-8 text-gray-200" />
                <p className="text-sm text-gray-400">No recent activities found</p>
              </div>
            ) : (
              recentActivities.map((activity, idx) => {
                const IconComponent = typeIconMap[activity.type] || Activity;
                const colors = colorMap[activity.color] || colorMap.blue;
                return (
                  <div
                    key={idx}
                    className="flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors duration-200 group cursor-pointer"
                  >
                    <div className={`w-9 h-9 rounded-lg ${colors.light} flex items-center justify-center flex-shrink-0`}>
                      <IconComponent className={`h-4 w-4 ${colors.bg.replace('bg-', 'text-')}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 truncate">{activity.action}</p>
                      <p className="text-xs text-gray-400">{getTimeAgo(activity.timestamp)}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-gray-300 group-hover:text-gray-500 transition-colors flex-shrink-0" />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* System Alerts */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center">
                <Bell className="h-4 w-4 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900">System Alerts</h3>
            </div>
            <span className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-600 rounded-full">4 Active</span>
          </div>
          <div className="p-4 space-y-2">
            {systemAlerts.map((alert, idx) => (
              <div
                key={idx}
                className={`flex items-start space-x-3 p-3 rounded-xl border ${alert.color} transition-all duration-200 hover:shadow-sm`}
              >
                <alert.icon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{alert.message}</p>
                  <p className="text-xs opacity-70 mt-0.5">{alert.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // --- Render Functions (legacy) ---
  const renderFunctions = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-violet-600 to-purple-700 rounded-2xl p-6 text-white">
        <h3 className="text-lg font-bold mb-2">Quick Actions</h3>
        <p className="text-violet-100 text-sm mb-4">Access admin functions quickly from the sidebar navigation</p>
        <div className="flex flex-wrap gap-2">
          {['Create User', 'View Reports', 'System Config', 'Audit Logs'].map((action) => (
            <span key={action} className="px-3 py-1.5 bg-white/20 rounded-lg text-xs font-medium backdrop-blur-sm">
              {action}
            </span>
          ))}
        </div>
      </div>

      {/* Actor Cards in functions tab too */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 stagger-children">
        {['admin', 'doctor', 'nurse', 'lab_technician', 'pharmacist', 'patient'].map((role) => (
          <div key={role} className="animate-fadeInUp">
            <ActorCard role={role} onClick={handleActorClick} />
          </div>
        ))}
      </div>
    </div>
  );

  // --- Render Tabs Content ---
  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'functions':
        return renderFunctions();
      default:
        return <p>Content coming soon...</p>;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Logo Header */}
      <div className="flex items-center justify-center py-4 bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3">
          <img src={logo} alt="MRS Logo" className="h-12 w-12 rounded-lg shadow-md" />
          <div>
            <h2 className="text-lg font-bold text-gray-900">Medical Record System</h2>
            <p className="text-xs text-gray-500">University of Gondar Student Clinic</p>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage your medical record system</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all duration-200"
          >
            <option value="day">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-100">
          <nav className="flex space-x-1 px-6" aria-label="Tabs">
            {[
              { key: 'overview', label: 'Overview', icon: Activity },
              { key: 'functions', label: 'Actor Management', icon: Users }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center space-x-2 py-4 px-4 border-b-2 font-medium text-sm transition-all duration-200 ${
                  activeTab === tab.key
                    ? 'border-violet-500 text-violet-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">{renderContent()}</div>
      </div>

      {/* Centered Actor Detail Modal */}
      <ActorDetailModal
        role={selectedRole}
        isOpen={showRoleModal}
        onClose={() => {
          setShowRoleModal(false);
          setSelectedRole(null);
        }}
      />
    </div>
  );
};

export default AdminDashboard;
