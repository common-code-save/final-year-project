import React, { useState, useEffect } from 'react'
import { Settings, Building, Mail, Clock, Shield, Database, Save, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react'
import { api } from '../../services/api'

const SystemConfiguration = () => {
  const [activeTab, setActiveTab] = useState('hospital')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saveMessage, setSaveMessage] = useState('')
  const [error, setError] = useState('')

  const [hospitalInfo, setHospitalInfo] = useState({
    name: 'Medical Record System Hospital',
    address: '123 Healthcare Ave, Medical City, MC 12345',
    phone: '+1 234 567 8900',
    email: 'info@mrshospital.com',
    website: 'https://mrshospital.com',
    license: 'HL-2024-001234'
  })

  const [systemSettings, setSystemSettings] = useState({
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    passwordExpiry: 90,
    backupFrequency: 'daily',
    maintenanceMode: false,
    debugMode: false,
    timezone: 'America/New_York',
    dateFormat: 'YYYY-MM-DD',
    language: 'en'
  })

  const [emailSettings, setEmailSettings] = useState({
    smtpHost: 'smtp.mrshospital.com',
    smtpPort: 587,
    senderEmail: 'noreply@mrshospital.com',
    senderName: 'MRS notifications',
    enableSSL: true
  })

  useEffect(() => {
    const fetchConfig = async () => {
      setLoading(true)
      try {
        const result = await api.get('/admin/config')
        if (result?.data) {
          if (result.data.hospitalInfo) setHospitalInfo(result.data.hospitalInfo)
          if (result.data.systemSettings) setSystemSettings(result.data.systemSettings)
          if (result.data.emailSettings) setEmailSettings(result.data.emailSettings)
        }
      } catch (err) {
        console.error('Failed to fetch config:', err)
        setError('Failed to load configuration from server')
      } finally {
        setLoading(false)
      }
    }
    fetchConfig()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setSaveMessage('')
    setError('')
    try {
      await api.put('/admin/config', { hospitalInfo, systemSettings, emailSettings })
      setSaveMessage('Settings saved successfully to database!')
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (err) {
      console.error('Failed to save settings:', err)
      setError('Failed to save settings: ' + (err.message || 'Unknown error'))
      setTimeout(() => setError(''), 5000)
    } finally {
      setSaving(false)
    }
  }

  const renderHospitalInfo = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Hospital Name</label>
          <input
            type="text"
            value={hospitalInfo.name}
            onChange={(e) => setHospitalInfo({...hospitalInfo, name: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">License Number</label>
          <input
            type="text"
            value={hospitalInfo.license}
            onChange={(e) => setHospitalInfo({...hospitalInfo, license: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Phone</label>
          <input
            type="text"
            value={hospitalInfo.phone}
            onChange={(e) => setHospitalInfo({...hospitalInfo, phone: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            value={hospitalInfo.email}
            onChange={(e) => setHospitalInfo({...hospitalInfo, email: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Address</label>
          <textarea
            value={hospitalInfo.address}
            onChange={(e) => setHospitalInfo({...hospitalInfo, address: e.target.value})}
            rows={2}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
      </div>
    </div>
  )

  const renderSystemSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Session Timeout (minutes)</label>
          <input
            type="number"
            value={systemSettings.sessionTimeout}
            onChange={(e) => setSystemSettings({...systemSettings, sessionTimeout: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Max Login Attempts</label>
          <input
            type="number"
            value={systemSettings.maxLoginAttempts}
            onChange={(e) => setSystemSettings({...systemSettings, maxLoginAttempts: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Password Expiry (days)</label>
          <input
            type="number"
            value={systemSettings.passwordExpiry}
            onChange={(e) => setSystemSettings({...systemSettings, passwordExpiry: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Backup Frequency</label>
          <select
            value={systemSettings.backupFrequency}
            onChange={(e) => setSystemSettings({...systemSettings, backupFrequency: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          >
            <option value="hourly">Hourly</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Timezone</label>
          <select
            value={systemSettings.timezone}
            onChange={(e) => setSystemSettings({...systemSettings, timezone: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          >
            <option value="America/New_York">Eastern Time</option>
            <option value="America/Chicago">Central Time</option>
            <option value="America/Denver">Mountain Time</option>
            <option value="America/Los_Angeles">Pacific Time</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Language</label>
          <select
            value={systemSettings.language}
            onChange={(e) => setSystemSettings({...systemSettings, language: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          >
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
          </select>
        </div>
      </div>
      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="font-medium text-gray-900">Maintenance Mode</p>
            <p className="text-sm text-gray-500">Disable access for non-admin users</p>
          </div>
          <button
            onClick={() => setSystemSettings({...systemSettings, maintenanceMode: !systemSettings.maintenanceMode})}
            className={`relative inline-flex h-6 w-11 items-center rounded-full ${systemSettings.maintenanceMode ? 'bg-violet-600' : 'bg-gray-200'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${systemSettings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="font-medium text-gray-900">Debug Mode</p>
            <p className="text-sm text-gray-500">Enable detailed error logging</p>
          </div>
          <button
            onClick={() => setSystemSettings({...systemSettings, debugMode: !systemSettings.debugMode})}
            className={`relative inline-flex h-6 w-11 items-center rounded-full ${systemSettings.debugMode ? 'bg-violet-600' : 'bg-gray-200'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${systemSettings.debugMode ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>
    </div>
  )

  const renderEmailSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">SMTP Host</label>
          <input
            type="text"
            value={emailSettings.smtpHost}
            onChange={(e) => setEmailSettings({...emailSettings, smtpHost: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">SMTP Port</label>
          <input
            type="number"
            value={emailSettings.smtpPort}
            onChange={(e) => setEmailSettings({...emailSettings, smtpPort: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Sender Email</label>
          <input
            type="email"
            value={emailSettings.senderEmail}
            onChange={(e) => setEmailSettings({...emailSettings, senderEmail: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Sender Name</label>
          <input
            type="text"
            value={emailSettings.senderName}
            onChange={(e) => setEmailSettings({...emailSettings, senderName: e.target.value})}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-violet-500 focus:border-violet-500"
          />
        </div>
      </div>
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div>
          <p className="font-medium text-gray-900">Enable SSL</p>
          <p className="text-sm text-gray-500">Use secure connection for email</p>
        </div>
        <button
          onClick={() => setEmailSettings({...emailSettings, enableSSL: !emailSettings.enableSSL})}
          className={`relative inline-flex h-6 w-11 items-center rounded-full ${emailSettings.enableSSL ? 'bg-violet-600' : 'bg-gray-200'}`}
        >
          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${emailSettings.enableSSL ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <RefreshCw className="h-8 w-8 text-violet-600 animate-spin" />
        <span className="ml-3 text-gray-500">Loading configuration...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">System Configuration</h1>
          <p className="text-sm text-gray-500">Configure hospital and system settings</p>
        </div>
        <div className="flex items-center space-x-3">
          {saveMessage && (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle className="h-4 w-4" />
              {saveMessage}
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center px-4 py-2 bg-violet-600 text-white rounded-md hover:bg-violet-700 disabled:opacity-50"
          >
            <Save className={`h-4 w-4 mr-2 ${saving ? 'animate-spin' : ''}`} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { key: 'hospital', label: 'Hospital Info', icon: Building },
              { key: 'system', label: 'System Settings', icon: Settings },
              { key: 'email', label: 'Email Settings', icon: Mail },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? 'border-violet-500 text-violet-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-6">
          {activeTab === 'hospital' && renderHospitalInfo()}
          {activeTab === 'system' && renderSystemSettings()}
          {activeTab === 'email' && renderEmailSettings()}
        </div>
      </div>
    </div>
  )
}

export default SystemConfiguration
