import React, { useState, useRef, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { api } from '../../services/api'
import { User, Mail, Phone, MapPin, Calendar, Heart, Shield, Edit, Save, Camera, X, CheckCircle, AlertCircle } from 'lucide-react'

const PatientProfile = () => {
  const { user, updateUser } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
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

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeInUp">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">My Profile</h1>
          <p className="text-sm text-gray-500">View and update your personal information</p>
        </div>
        <div className="flex gap-3">
          {isEditing ? (
            <>
              <button onClick={cancelEdit}
                className="flex items-center px-4 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all duration-200">
                <X className="h-4 w-4 mr-2" /> Cancel
              </button>
              <button onClick={handleSave} disabled={loading}
                className="flex items-center px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50">
                <Save className="h-4 w-4 mr-2" /> {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          ) : (
            <button onClick={() => setIsEditing(true)}
              className="flex items-center px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200">
              <Edit className="h-4 w-4 mr-2" /> Edit Profile
            </button>
          )}
        </div>
      </div>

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
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl shadow-xl p-8 text-white relative overflow-hidden">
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
            <p className="text-blue-100 text-sm mt-1">{user?.email}</p>
            <div className="flex items-center gap-3 mt-3">
              <span className="px-3 py-1 bg-white/20 rounded-lg text-sm font-medium backdrop-blur-sm">Patient</span>
              <span className={`px-3 py-1 rounded-lg text-sm font-medium ${user?.is_active !== false ? 'bg-emerald-400/30 text-emerald-100' : 'bg-red-400/30 text-red-100'}`}>
                {user?.is_active !== false ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Information */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-500/5 to-blue-500/5">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <User className="h-5 w-5 text-blue-600" /> Personal Information
            </h3>
          </div>
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-0.5">First Name</label>
                {isEditing ? (
                  <input type="text" value={profile.first_name} onChange={(e) => {
                    const val = e.target.value;
                    const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                    setProfile({...profile, first_name: capitalized});
                  }}
                    className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all" />
                ) : (
                  <p className="text-sm text-gray-900 font-medium mt-1">{profile.first_name || '—'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-0.5">Last Name</label>
                {isEditing ? (
                  <input type="text" value={profile.last_name} onChange={(e) => {
                    const val = e.target.value;
                    const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                    setProfile({...profile, last_name: capitalized});
                  }}
                    className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all" />
                ) : (
                  <p className="text-sm text-gray-900 font-medium mt-1">{profile.last_name || '—'}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-0.5">Date of Birth</label>
                {isEditing ? (
                  <input type="date" value={profile.date_of_birth} onChange={(e) => setProfile({...profile, date_of_birth: e.target.value})}
                    className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all" />
                ) : (
                  <p className="text-sm text-gray-900 font-medium mt-1">{profile.date_of_birth || '—'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-0.5">Gender</label>
                {isEditing ? (
                  <select value={profile.gender} onChange={(e) => setProfile({...profile, gender: e.target.value})}
                    className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all">
                    <option value="">Select...</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                ) : (
                  <p className="text-sm text-gray-900 font-medium mt-1">{profile.gender ? profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1) : '—'}</p>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-0.5">Username</label>
              <p className="text-sm text-gray-900 font-medium font-mono mt-1">{user?.username || '—'}</p>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-500/5 to-blue-500/5">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Phone className="h-5 w-5 text-blue-600" /> Contact Information
            </h3>
          </div>
          <div className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-0.5">Email</label>
              {isEditing ? (
                <input type="email" value={profile.email} onChange={(e) => setProfile({...profile, email: e.target.value})}
                  className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all" />
              ) : (
                <p className="text-sm text-gray-900 font-medium mt-1">{profile.email || '—'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-0.5">Phone</label>
              {isEditing ? (
                <input type="tel" value={profile.phone} onChange={(e) => setProfile({...profile, phone: e.target.value})}
                  className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all" />
              ) : (
                <p className="text-sm text-gray-900 font-medium mt-1">{profile.phone || '—'}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-0.5">Address</label>
              {isEditing ? (
                <textarea value={profile.address} onChange={(e) => setProfile({...profile, address: e.target.value})} rows={3}
                  className="mt-1 block w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all" />
              ) : (
                <p className="text-sm text-gray-900 font-medium mt-1">{profile.address || '—'}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PatientProfile
