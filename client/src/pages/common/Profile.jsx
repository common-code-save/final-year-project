import React, { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { api } from '../../services/api'
import {
  User, Mail, Phone, MapPin, Calendar, Shield, Edit, Save, Camera, X, Lock, CheckCircle, AlertCircle, Upload
} from 'lucide-react'

const roleConfig = {
  admin: {
    gradient: 'from-blue-500 to-blue-100',
    accent: 'blue',
    label: 'System Administrator',
    permissions: ['Manage Users', 'Manage System', 'View Reports', 'Manage Roles', 'Audit Logs', 'System Config']
  },
  doctor: {
    gradient: 'from-blue-500 to-blue-100',
    accent: 'blue',
    label: 'Medical Doctor',
    permissions: ['View Patients', 'Manage Records', 'Create Prescriptions', 'View Lab Results', 'Manage Appointments']
  },
  nurse: {
    gradient: 'from-blue-500 to-blue-100',
    accent: 'blue',
    label: 'Registered Nurse',
    permissions: ['Register Patients', 'Manage Appointments', 'Record Vitals', 'Administer Medications', 'View Patient Records']
  },
  patient: {
    gradient: 'from-blue-500 to-blue-100',
    accent: 'blue',
    label: 'Patient',
    permissions: ['View Own Records', 'Book Appointments', 'View Prescriptions', 'View Lab Results', 'Update Profile']
  },
  lab_technician: {
    gradient: 'from-blue-500 to-blue-100',
    accent: 'blue',
    label: 'Lab Technician',
    permissions: ['View Tests', 'Enter Results', 'Manage Equipment', 'View Test Orders']
  },
  pharmacist: {
    gradient: 'from-blue-500 to-blue-100',
    accent: 'blue',
    label: 'Pharmacist',
    permissions: ['View Prescriptions', 'Dispense Medication', 'Manage Inventory', 'View Dispensing Records']
  },
  receptionist: {
    gradient: 'from-blue-500 to-blue-100',
    accent: 'blue',
    label: 'Receptionist',
    permissions: ['Register Patients', 'Manage Appointments', 'Check-In Patients', 'Manage Queue', 'Billing', 'View Reports']
  }
}

const accentClasses = {
  violet: { ring: 'focus:ring-violet-500', bg: 'bg-violet-50', text: 'text-violet-600', border: 'border-violet-200', badge: 'bg-violet-100 text-violet-700' },
  blue: { ring: 'focus:ring-blue-500', bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200', badge: 'bg-blue-100 text-blue-700' },
  rose: { ring: 'focus:ring-rose-500', bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-200', badge: 'bg-rose-100 text-rose-700' },
  emerald: { ring: 'focus:ring-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-700' },
  amber: { ring: 'focus:ring-amber-500', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200', badge: 'bg-amber-100 text-amber-700' },
  sky: { ring: 'focus:ring-sky-500', bg: 'bg-sky-50', text: 'text-sky-600', border: 'border-sky-200', badge: 'bg-sky-100 text-sky-700' },
  teal: { ring: 'focus:ring-teal-500', bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200', badge: 'bg-teal-100 text-teal-700' }
}

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const fileInputRef = useRef(null)
  const [profile, setProfile] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    date_of_birth: '',
    gender: ''
  })
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const config = roleConfig[user?.role] || roleConfig.admin
  const colors = accentClasses[config.accent] || accentClasses.violet

  useEffect(() => {
    if (user) {
      setProfile({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        date_of_birth: user.date_of_birth ? user.date_of_birth.split('T')[0] : '',
        gender: user.gender || ''
      })
    }
  }, [user])

  const handleSave = async () => {
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      const result = await api.put(`/users/${user._id}`, profile)
      if (result?.success) {
        setSuccess('Profile updated successfully!')
        updateUser(profile)
        setIsEditing(false)
        setTimeout(() => setSuccess(''), 3000)
      }
    } catch (err) {
      setError(err.message || 'Failed to update profile')
      setTimeout(() => setError(''), 5000)
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match')
      setTimeout(() => setError(''), 5000)
      return
    }
    if (passwordData.newPassword.length < 6) {
      setError('Password must be at least 6 characters')
      setTimeout(() => setError(''), 5000)
      return
    }
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      const result = await api.put(`/users/${user._id}`, { password: passwordData.newPassword })
      if (result?.success) {
        setSuccess('Password changed successfully!')
        setShowPasswordModal(false)
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
        setTimeout(() => setSuccess(''), 3000)
      }
    } catch (err) {
      setError(err.message || 'Failed to change password')
      setTimeout(() => setError(''), 5000)
    } finally {
      setLoading(false)
    }
  }

  const cancelEdit = () => {
    setIsEditing(false)
    if (user) {
      setProfile({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        date_of_birth: user.date_of_birth ? user.date_of_birth.split('T')[0] : '',
        gender: user.gender || ''
      })
    }
  }

  const handlePhotoClick = () => {
    fileInputRef.current?.click()
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB')
      setTimeout(() => setError(''), 5000)
      return
    }

    setUploading(true)
    setError('')
    try {
      const result = await api.upload(`/users/${user._id}/profile-picture`, (() => {
        const fd = new FormData()
        fd.append('profile_picture', file)
        return fd
      })())

      if (result?.success) {
        updateUser({ profile_picture: result.data.profile_picture })
        const stored = JSON.parse(localStorage.getItem('user') || '{}')
        stored.profile_picture = result.data.profile_picture
        localStorage.setItem('user', JSON.stringify(stored))
        setSuccess('Profile picture updated!')
        setTimeout(() => setSuccess(''), 3000)
      }
    } catch (err) {
      setError(err.message || 'Failed to upload profile picture')
      setTimeout(() => setError(''), 5000)
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const inputClass = `mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm
    focus:outline-none focus:ring-2 ${colors.ring}/30 focus:border-${config.accent}-400 transition-all duration-200`
  const labelClass = 'block text-sm font-medium text-gray-500 mb-0.5'
  const valueClass = 'text-sm text-gray-900 font-medium mt-1'

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeInUp">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-sm text-gray-500 mt-0.5">View and manage your account information</p>
        </div>
        <div className="flex gap-3">
          {isEditing ? (
            <>
              <button onClick={cancelEdit}
                className="flex items-center px-4 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all duration-200">
                <X className="h-4 w-4 mr-2" /> Cancel
              </button>
              <button onClick={handleSave} disabled={loading}
                className={`flex items-center px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r ${config.gradient} rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50`}>
                <Save className="h-4 w-4 mr-2" /> {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setShowPasswordModal(true)}
                className="flex items-center px-4 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all duration-200">
                <Lock className="h-4 w-4 mr-2" /> Change Password
              </button>
              <button onClick={() => setIsEditing(true)}
                className={`flex items-center px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r ${config.gradient} rounded-xl shadow-lg hover:shadow-xl transition-all duration-200`}>
                <Edit className="h-4 w-4 mr-2" /> Edit Profile
              </button>
            </>
          )}
        </div>
      </div>

      {/* Alerts */}
      {success && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl animate-fadeInDown">
          <CheckCircle className="h-5 w-5 text-emerald-600 flex-shrink-0" />
          <p className="text-sm font-medium text-emerald-800">{success}</p>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl animate-fadeInDown">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
          <p className="text-sm font-medium text-red-800">{error}</p>
        </div>
      )}

      {/* Profile Header Card */}
      <div className={`bg-gradient-to-r ${config.gradient} rounded-2xl shadow-xl p-8 text-white relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative flex items-center gap-6">
          <div className="relative">
            {user?.profile_picture ? (
              <img
                src={`http://localhost:5000${user.profile_picture}`}
                alt="Profile"
                className="h-24 w-24 rounded-2xl object-cover shadow-lg border-2 border-white/30"
              />
            ) : (
              <div className="h-24 w-24 rounded-2xl bg-white/20 flex items-center justify-center text-3xl font-bold backdrop-blur-sm shadow-lg">
                {(user?.first_name?.[0] || '?').toUpperCase()}{(user?.last_name?.[0] || '').toUpperCase()}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              onClick={handlePhotoClick}
              disabled={uploading}
              className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-700 shadow-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
              title="Upload profile picture"
            >
              {uploading ? (
                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Camera className="h-4 w-4" />
              )}
            </button>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{user?.first_name} {user?.last_name}</h2>
            <p className="text-white/80 text-sm mt-1">{user?.email}</p>
            <div className="flex items-center gap-3 mt-3">
              <span className="px-3 py-1 bg-white/20 rounded-lg text-sm font-medium backdrop-blur-sm">
                {config.label}
              </span>
              <span className={`px-3 py-1 rounded-lg text-sm font-medium ${user?.is_active !== false ? 'bg-emerald-400/30 text-emerald-100' : 'bg-red-400/30 text-red-100'}`}>
                {user?.is_active !== false ? 'Active' : 'Inactive'}
              </span>
              {user?.approval_status && (
                <span className="px-3 py-1 bg-white/20 rounded-lg text-sm font-medium backdrop-blur-sm capitalize">
                  {user.approval_status}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Information */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className={`px-6 py-4 border-b border-gray-100 bg-gradient-to-r ${config.gradient}/5`}>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <User className={`h-5 w-5 ${colors.text}`} /> Personal Information
            </h3>
          </div>
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>First Name</label>
                {isEditing ? (
                  <input type="text" value={profile.first_name}
                    onChange={(e) => {
                      const val = e.target.value;
                      const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                      setProfile({...profile, first_name: capitalized});
                    }}
                    className={inputClass} />
                ) : (
                  <p className={valueClass}>{profile.first_name || '—'}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Last Name</label>
                {isEditing ? (
                  <input type="text" value={profile.last_name}
                    onChange={(e) => {
                      const val = e.target.value;
                      const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                      setProfile({...profile, last_name: capitalized});
                    }}
                    className={inputClass} />
                ) : (
                  <p className={valueClass}>{profile.last_name || '—'}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Date of Birth</label>
                {isEditing ? (
                  <input type="date" value={profile.date_of_birth}
                    onChange={(e) => setProfile({...profile, date_of_birth: e.target.value})}
                    className={inputClass} />
                ) : (
                  <p className={valueClass}>{profile.date_of_birth || '—'}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Gender</label>
                {isEditing ? (
                  <select value={profile.gender}
                    onChange={(e) => setProfile({...profile, gender: e.target.value})}
                    className={inputClass}>
                    <option value="">Select...</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                ) : (
                  <p className={valueClass}>{profile.gender ? profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1) : '—'}</p>
                )}
              </div>
            </div>
            <div>
              <label className={labelClass}>Username</label>
              <p className={`${valueClass} font-mono`}>{user?.username || '—'}</p>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className={`px-6 py-4 border-b border-gray-100 bg-gradient-to-r ${config.gradient}/5`}>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Phone className={`h-5 w-5 ${colors.text}`} /> Contact Information
            </h3>
          </div>
          <div className="p-6 space-y-5">
            <div>
              <label className={labelClass}>Email Address</label>
              {isEditing ? (
                <input type="email" value={profile.email}
                  onChange={(e) => setProfile({...profile, email: e.target.value})}
                  className={inputClass} />
              ) : (
                <p className={valueClass}>{profile.email || '—'}</p>
              )}
            </div>
            <div>
              <label className={labelClass}>Phone Number</label>
              {isEditing ? (
                <input type="tel" value={profile.phone}
                  onChange={(e) => setProfile({...profile, phone: e.target.value})}
                  className={inputClass} />
              ) : (
                <p className={valueClass}>{profile.phone || '—'}</p>
              )}
            </div>
            <div>
              <label className={labelClass}>Address</label>
              {isEditing ? (
                <textarea value={profile.address} rows={3}
                  onChange={(e) => setProfile({...profile, address: e.target.value})}
                  className={inputClass} />
              ) : (
                <p className={valueClass}>{profile.address || '—'}</p>
              )}
            </div>
          </div>
        </div>

        {/* Role & Permissions */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className={`px-6 py-4 border-b border-gray-100 bg-gradient-to-r ${config.gradient}/5`}>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Shield className={`h-5 w-5 ${colors.text}`} /> Role & Permissions
            </h3>
          </div>
          <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-lg`}>
                <Shield className="h-7 w-7 text-white" />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">{config.label}</p>
                <p className="text-sm text-gray-500 capitalize">Role: {user?.role?.replace('_', ' ')}</p>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-3">Assigned Permissions</p>
              <div className="flex flex-wrap gap-2">
                {config.permissions.map((perm, idx) => (
                  <span key={idx} className={`px-3 py-1.5 text-sm font-medium rounded-lg ${colors.badge}`}>
                    {perm}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowPasswordModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fadeInDown">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Lock className={`h-5 w-5 ${colors.text}`} /> Change Password
              </h3>
              <button onClick={() => setShowPasswordModal(false)}
                className="p-1 rounded-lg hover:bg-gray-100 transition-colors">
                <X className="h-5 w-5 text-gray-400" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>New Password</label>
                <input type="password" placeholder="Min 6 characters" value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                  className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Confirm New Password</label>
                <input type="password" placeholder="Re-enter new password" value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                  className={inputClass} />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all">
                  Cancel
                </button>
                <button onClick={handlePasswordChange} disabled={loading}
                  className={`px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r ${config.gradient} rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50`}>
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile
