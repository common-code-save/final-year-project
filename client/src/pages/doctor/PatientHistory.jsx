import React, { useState, useEffect } from 'react'
import { Search, FileText, User, Activity, Pill, TestTube, Eye, Download, X, ChevronRight, Heart, AlertTriangle, ClipboardList, FlaskConical, Loader2, RefreshCw } from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'

const PatientHistory = () => {
  const { user } = useAuth()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [patientData, setPatientData] = useState(null)
  const [loadingPatient, setLoadingPatient] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [panelOpen, setPanelOpen] = useState(false)
  const [doctorId, setDoctorId] = useState(null)
  const [showLabForm, setShowLabForm] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [patientsRes, doctorRes] = await Promise.all([
        api.get('/patients'),
        api.get('/doctors/me').catch(() => null)
      ])

      if (patientsRes?.data) {
        const patientsList = Array.isArray(patientsRes.data.patients) ? patientsRes.data.patients
          : Array.isArray(patientsRes.data) ? patientsRes.data : []
        setPatients(patientsList)
      }

      if (doctorRes?.data?.doctor) {
        setDoctorId(doctorRes.data.doctor._id || doctorRes.data.doctor.id)
      }
    } catch (err) {
      console.error('Error fetching patients:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchPatientFullData = async (patientId) => {
    try {
      setLoadingPatient(true)
      const res = await api.get(`/patients/${patientId}/full-data`)
      if (res?.data) {
        setPatientData(res.data)
      }
    } catch (err) {
      console.error('Error fetching patient data:', err)
    } finally {
      setLoadingPatient(false)
    }
  }

  const filteredPatients = patients.filter(p => {
    const name = `${p.first_name || ''} ${p.last_name || ''}`.trim()
    const mrn = p.mrn || ''
    return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mrn.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const openPanel = (patient) => {
    setSelectedPatient(patient)
    setActiveTab('overview')
    setPanelOpen(true)
    const patientId = patient._id || patient.id
    fetchPatientFullData(patientId)
  }

  const closePanel = () => {
    setPanelOpen(false)
    setTimeout(() => {
      setSelectedPatient(null)
      setPatientData(null)
    }, 350)
  }

  const handleCreateLabTest = async (labData) => {
    try {
      await api.post('/lab', labData)
      setSuccessMessage('Lab test ordered successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowLabForm(false)
      if (selectedPatient) {
        fetchPatientFullData(selectedPatient._id || selectedPatient.id)
      }
    } catch (err) {
      alert('Error creating lab test: ' + err.message)
    }
  }

  const getInitials = (p) => {
    const name = `${p.first_name || ''} ${p.last_name || ''}`.trim()
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  const getFullName = (p) => `${p.first_name || ''} ${p.last_name || ''}`.trim()

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  const getGradient = (id) => {
    const gradients = ['#3b82f6', '#60a5fa', '#2563eb', '#93c5fd', '#1d4ed8']
    return gradients[(id || 0) % gradients.length]
  }

  const tabs = [
    { key: 'overview', label: 'Overview', icon: <User size={15} /> },
    { key: 'records', label: 'Records', icon: <FileText size={15} /> },
    { key: 'diagnoses', label: 'Diagnoses', icon: <Activity size={15} /> },
    { key: 'prescriptions', label: 'Prescriptions', icon: <Pill size={15} /> },
    { key: 'lab-results', label: 'Lab Results', icon: <TestTube size={15} /> },
  ]

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Patients...</p>
      </div>
    </div>
  )

  const records = patientData?.medical_records || []
  const diagnoses = patientData?.diagnoses || []
  const prescriptions = patientData?.prescriptions || []
  const labResults = patientData?.lab_tests || []
  const vitalSigns = patientData?.vital_signs || []

  return (
    <>
      <style>{`
        * { box-sizing: border-box; }
        .ph-page { display: flex; gap: 0; min-height: calc(100vh - 120px); position: relative; }
        .ph-main { flex: 1; min-width: 0; transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1); }
        .ph-main.panel-open { flex: 0 0 55%; }
        .ph-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
        .ph-header-left { display: flex; align-items: center; gap: 14px; }
        .ph-header-icon { width: 44px; height: 44px; border-radius: 13px; background: linear-gradient(135deg, #3b82f6, #60a5fa); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.35); color: white; }
        .ph-title { font-size: 22px; font-weight: 700; color: #111827; margin: 0; }
        .ph-subtitle { font-size: 13px; color: #9ca3af; margin: 2px 0 0; }
        .ph-search-wrap { position: relative; margin-bottom: 20px; }
        .ph-search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #9ca3af; }
        .ph-search { width: 100%; padding: 11px 40px 11px 42px; border: 2px solid #e5e7eb; border-radius: 12px; font-size: 14px; outline: none; transition: all 0.2s; background: white; }
        .ph-search:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12); }
        .ph-search-clear { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: #f3f4f6; border: none; border-radius: 6px; padding: 4px; cursor: pointer; display: flex; color: #6b7280; }
        .ph-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
        .ph-card { background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04); cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .ph-card:hover { transform: translateY(-3px); box-shadow: 0 8px 30px rgba(0,0,0,0.1); }
        .ph-card.selected { box-shadow: 0 0 0 3px #3b82f6, 0 8px 30px rgba(0,0,0,0.12); }
        .ph-card-header { padding: 16px 18px; display: flex; justify-content: space-between; align-items: center; }
        .ph-card-header-left { display: flex; align-items: center; gap: 12px; }
        .ph-avatar { width: 42px; height: 42px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
        .ph-card-name { font-size: 15px; font-weight: 700; color: white; margin: 0; }
        .ph-card-mrn { font-size: 12px; color: rgba(255,255,255,0.75); margin: 1px 0 0; }
        .ph-card-body { padding: 0 18px 14px; }
        .ph-card-info { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px; }
        .ph-card-info-item { display: flex; flex-direction: column; gap: 1px; }
        .ph-card-info-label { font-size: 10px; color: #b0b5bf; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .ph-card-info-value { font-size: 13px; color: #1f2937; font-weight: 600; }
        .ph-card-footer { padding: 12px 18px; border-top: 1px solid #f3f4f6; display: flex; justify-content: space-between; align-items: center; background: #fafafa; font-size: 12px; color: #9ca3af; }
        .ph-panel-overlay { position: fixed; inset: 0; z-index: 60; background: rgba(0,0,0,0.2); opacity: 0; pointer-events: none; transition: opacity 0.3s ease; }
        .ph-panel-overlay.visible { opacity: 1; pointer-events: auto; }
        .ph-panel { position: fixed; top: 0; right: 0; width: 45%; max-width: 600px; min-width: 380px; height: 100vh; z-index: 61; background: #f9fafb; box-shadow: -8px 0 40px rgba(0,0,0,0.15); transform: translateX(100%); opacity: 0; transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1); display: flex; flex-direction: column; overflow: hidden; }
        .ph-panel.open { transform: translateX(0); opacity: 1; }
        .ph-panel-header { padding: 20px 24px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; }
        .ph-panel-header-left { display: flex; align-items: center; gap: 14px; }
        .ph-panel-avatar { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 18px; box-shadow: 0 3px 10px rgba(0,0,0,0.15); }
        .ph-panel-name { font-size: 18px; font-weight: 700; color: white; margin: 0; }
        .ph-panel-mrn { font-size: 13px; color: rgba(255,255,255,0.75); margin: 2px 0 0; }
        .ph-panel-close { width: 36px; height: 36px; border-radius: 10px; background: rgba(255,255,255,0.2); border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; color: white; transition: all 0.2s; }
        .ph-tabs { display: flex; padding: 0 24px; background: white; border-bottom: 1px solid #e5e7eb; flex-shrink: 0; overflow-x: auto; }
        .ph-tab { position: relative; display: flex; align-items: center; gap: 7px; padding: 14px 16px; border: none; background: none; font-size: 13px; font-weight: 500; color: #6b7280; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .ph-tab:hover { color: #374151; }
        .ph-tab.active { color: #3b82f6; font-weight: 600; }
        .ph-tab.active::after { content: ''; position: absolute; bottom: 0; left: 16px; right: 16px; height: 2.5px; background: #3b82f6; border-radius: 3px 3px 0 0; }
        .ph-panel-body { flex: 1; overflow-y: auto; padding: 20px 24px; }
        .ph-panel-body::-webkit-scrollbar { width: 5px; }
        .ph-panel-body::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 3px; }
        .ph-info-card { background: white; border-radius: 12px; padding: 18px; border: 1px solid #f0f0f0; box-shadow: 0 1px 3px rgba(0,0,0,0.04); margin-bottom: 16px; }
        .ph-info-card-title { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; color: #111827; margin: 0 0 14px; }
        .ph-info-row { display: flex; justify-content: space-between; align-items: center; padding: 9px 0; border-bottom: 1px solid #f9fafb; }
        .ph-info-row:last-child { border-bottom: none; }
        .ph-info-label { font-size: 13px; color: #6b7280; font-weight: 500; }
        .ph-info-value { font-size: 13px; color: #111827; font-weight: 600; }
        .ph-record { background: white; border-radius: 12px; border: 1px solid #f0f0f0; margin-bottom: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.04); }
        .ph-record-top { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-bottom: 1px solid #f9fafb; }
        .ph-record-icon { width: 36px; height: 36px; border-radius: 9px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .ph-record-icon-blue { background: #eef2ff; color: #6366f1; }
        .ph-record-icon-green { background: #eff6ff; color: #3b82f6; }
        .ph-record-icon-amber { background: #eff6ff; color: #3b82f6; }
        .ph-record-title { font-size: 14px; font-weight: 700; color: #111827; margin: 0; }
        .ph-record-meta { font-size: 11px; color: #9ca3af; margin: 1px 0 0; }
        .ph-record-badge { margin-left: auto; padding: 3px 10px; border-radius: 16px; font-size: 11px; font-weight: 600; white-space: nowrap; }
        .ph-badge-blue { background: #eef2ff; color: #6366f1; }
        .ph-badge-green { background: #eff6ff; color: #2563eb; }
        .ph-badge-amber { background: #fef3c7; color: #92400e; }
        .ph-badge-gray { background: #f3f4f6; color: #6b7280; }
        .ph-record-body { padding: 14px 16px; }
        .ph-record-field { margin-bottom: 10px; }
        .ph-record-field:last-child { margin-bottom: 0; }
        .ph-record-field-label { font-size: 11px; color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 3px; }
        .ph-record-field-value { font-size: 13px; color: #374151; line-height: 1.5; }
        .ph-rx-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; padding: 14px 16px; }
        .ph-rx-item { display: flex; flex-direction: column; gap: 2px; }
        .ph-rx-label { font-size: 10px; color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; }
        .ph-rx-value { font-size: 13px; color: #111827; font-weight: 600; }
        .ph-empty { display: flex; flex-direction: column; align-items: center; padding: 50px 20px; color: #d1d5db; }
        .ph-empty-text { font-size: 15px; font-weight: 600; color: #9ca3af; margin-top: 12px; }
        .ph-empty-sub { font-size: 13px; color: #c4c9d4; margin-top: 4px; }
        @media (max-width: 900px) {
          .ph-panel { width: 100%; max-width: 100%; min-width: 100%; }
          .ph-main.panel-open { flex: 1; }
        }
      `}</style>

      <div className="ph-page">
        <div className={`ph-main ${panelOpen ? 'panel-open' : ''}`}>
          <div className="ph-header">
            <div className="ph-header-left">
              <div className="ph-header-icon">
                <Heart size={22} />
              </div>
              <div>
                <h1 className="ph-title">Patient Medical History</h1>
                <p className="ph-subtitle">{patients.length} patients registered</p>
              </div>
            </div>
            <button onClick={fetchData} className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-4 flex items-center gap-2">
              <span className="font-medium">{successMessage}</span>
            </div>
          )}

          <div className="ph-search-wrap">
            <Search size={16} className="ph-search-icon" />
            <input
              type="text"
              placeholder="Search patients by name or MRN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="ph-search"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="ph-search-clear">
                <X size={14} />
              </button>
            )}
          </div>

          <div className="ph-grid">
            {filteredPatients.map((patient) => {
              const patientId = patient._id || patient.id
              return (
                <div
                  key={patientId}
                  className={`ph-card ${selectedPatient?._id === patientId && panelOpen ? 'selected' : ''}`}
                  onClick={() => openPanel(patient)}
                >
                  <div className="ph-card-header" style={{ background: `linear-gradient(135deg, ${getGradient(patientId)}, ${getGradient(patientId)}dd)` }}>
                    <div className="ph-card-header-left">
                      <div className="ph-avatar" style={{ background: 'rgba(255,255,255,0.25)' }}>
                        {getInitials(patient)}
                      </div>
                      <div>
                        <h3 className="ph-card-name">{getFullName(patient)}</h3>
                        <p className="ph-card-mrn">{patient.mrn || 'N/A'}</p>
                      </div>
                    </div>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                      <Eye size={15} />
                    </div>
                  </div>
                  <div className="ph-card-body">
                    <div className="ph-card-info">
                      <div className="ph-card-info-item">
                        <span className="ph-card-info-label">Age</span>
                        <span className="ph-card-info-value">{patient.age || 'N/A'} yrs</span>
                      </div>
                      <div className="ph-card-info-item">
                        <span className="ph-card-info-label">Gender</span>
                        <span className="ph-card-info-value">{patient.gender || 'N/A'}</span>
                      </div>
                      <div className="ph-card-info-item">
                        <span className="ph-card-info-label">Student ID</span>
                        <span className="ph-card-info-value">{patient.student_id || 'N/A'}</span>
                      </div>
                      <div className="ph-card-info-item">
                        <span className="ph-card-info-label">Campus</span>
                        <span className="ph-card-info-value">{patient.campus || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="ph-card-footer">
                    <span>{patient.phone || 'No phone'}</span>
                    <ChevronRight size={14} />
                  </div>
                </div>
              )
            })}
          </div>

          {filteredPatients.length === 0 && (
            <div className="ph-empty">
              <Search size={48} />
              <p className="ph-empty-text">No patients found</p>
              <p className="ph-empty-sub">Try adjusting your search terms</p>
            </div>
          )}
        </div>

        <div className={`ph-panel-overlay ${panelOpen ? 'visible' : ''}`} onClick={closePanel} />
        <div className={`ph-panel ${panelOpen ? 'open' : ''}`}>
          {selectedPatient && (
            <>
              <div className="ph-panel-header" style={{ background: `linear-gradient(135deg, ${getGradient(selectedPatient._id || selectedPatient.id)}, ${getGradient(selectedPatient._id || selectedPatient.id)}dd)` }}>
                <div className="ph-panel-header-left">
                  <div className="ph-panel-avatar" style={{ background: 'rgba(255,255,255,0.25)' }}>
                    {getInitials(selectedPatient)}
                  </div>
                  <div>
                    <h2 className="ph-panel-name">{getFullName(selectedPatient)}</h2>
                    <p className="ph-panel-mrn">{selectedPatient.mrn || 'N/A'} &bull; {selectedPatient.gender || ''}</p>
                  </div>
                </div>
                <button className="ph-panel-close" onClick={closePanel}>
                  <X size={18} />
                </button>
              </div>

              <div className="ph-tabs">
                {tabs.map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`ph-tab ${activeTab === tab.key ? 'active' : ''}`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="ph-panel-body">
                {loadingPatient ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  </div>
                ) : (
                  <>
                    {activeTab === 'overview' && (
                      <div>
                        <div className="ph-info-card">
                          <h4 className="ph-info-card-title">
                            <User size={15} style={{ color: '#3b82f6' }} />
                            Personal Information
                          </h4>
                          {[
                            ['MRN', selectedPatient.mrn],
                            ['Age', selectedPatient.age ? `${selectedPatient.age} years` : 'N/A'],
                            ['Gender', selectedPatient.gender],
                            ['Student ID', selectedPatient.student_id || 'N/A'],
                            ['Campus', selectedPatient.campus || 'N/A'],
                            ['Department', selectedPatient.department || 'N/A'],
                            ['Phone', selectedPatient.phone || 'N/A'],
                          ].map(([label, value], i) => (
                            <div key={i} className="ph-info-row">
                              <span className="ph-info-label">{label}</span>
                              <span className="ph-info-value">{value}</span>
                            </div>
                          ))}
                        </div>
                        {vitalSigns.length > 0 && (
                          <div className="ph-info-card">
                            <h4 className="ph-info-card-title">
                              <Activity size={15} style={{ color: '#3b82f6' }} />
                              Latest Vital Signs
                            </h4>
                            {vitalSigns[0]?.blood_pressure_systolic && (
                              <div className="ph-info-row">
                                <span className="ph-info-label">Blood Pressure</span>
                                <span className="ph-info-value">{vitalSigns[0].blood_pressure_systolic}/{vitalSigns[0].blood_pressure_diastolic} mmHg</span>
                              </div>
                            )}
                            {vitalSigns[0]?.heart_rate && (
                              <div className="ph-info-row">
                                <span className="ph-info-label">Heart Rate</span>
                                <span className="ph-info-value">{vitalSigns[0].heart_rate} bpm</span>
                              </div>
                            )}
                            {vitalSigns[0]?.temperature && (
                              <div className="ph-info-row">
                                <span className="ph-info-label">Temperature</span>
                                <span className="ph-info-value">{vitalSigns[0].temperature} C</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === 'records' && (
                      <div>
                        {records.length === 0 ? (
                          <div className="ph-empty">
                            <FileText size={48} />
                            <p className="ph-empty-text">No medical records</p>
                          </div>
                        ) : records.map((record, i) => (
                          <div key={record.id || record._id || i} className="ph-record">
                            <div className="ph-record-top">
                              <div className="ph-record-icon ph-record-icon-blue">
                                <ClipboardList size={16} />
                              </div>
                              <div style={{ flex: 1 }}>
                                <h5 className="ph-record-title">{(record.record_type || 'consultation').replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</h5>
                                <p className="ph-record-meta">{formatDate(record.created_at || record.record_date)} {record.doctor_first_name ? `&bull; Dr. ${record.doctor_first_name} ${record.doctor_last_name}` : ''}</p>
                              </div>
                              <span className="ph-record-badge ph-badge-blue">{record.record_type || 'consultation'}</span>
                            </div>
                            <div className="ph-record-body">
                              {record.chief_complaint && (
                                <div className="ph-record-field">
                                  <div className="ph-record-field-label">Chief Complaint</div>
                                  <div className="ph-record-field-value">{record.chief_complaint}</div>
                                </div>
                              )}
                              {record.assessment && (
                                <div className="ph-record-field">
                                  <div className="ph-record-field-label">Assessment</div>
                                  <div className="ph-record-field-value">{record.assessment}</div>
                                </div>
                              )}
                              {record.plan && (
                                <div className="ph-record-field">
                                  <div className="ph-record-field-label">Plan</div>
                                  <div className="ph-record-field-value">{record.plan}</div>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTab === 'diagnoses' && (
                      <div>
                        {diagnoses.length === 0 ? (
                          <div className="ph-empty">
                            <Activity size={48} />
                            <p className="ph-empty-text">No diagnoses</p>
                          </div>
                        ) : diagnoses.map((diag, i) => (
                          <div key={diag.id || diag._id || i} className="ph-record">
                            <div className="ph-record-top">
                              <div className="ph-record-icon ph-record-icon-green">
                                <Activity size={16} />
                              </div>
                              <div style={{ flex: 1 }}>
                                <h5 className="ph-record-title">{diag.diagnosis_name}</h5>
                                <p className="ph-record-meta">{formatDate(diag.diagnosed_date)} {diag.doctor_first_name ? `&bull; Dr. ${diag.doctor_first_name} ${diag.doctor_last_name}` : ''}</p>
                              </div>
                              <span className={`ph-record-badge ${diag.status === 'active' ? 'ph-badge-green' : 'ph-badge-gray'}`}>{diag.status}</span>
                            </div>
                            {diag.description && (
                              <div className="ph-record-body">
                                <div className="ph-record-field">
                                  <div className="ph-record-field-value">{diag.description}</div>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTab === 'prescriptions' && (
                      <div>
                        {prescriptions.length === 0 ? (
                          <div className="ph-empty">
                            <Pill size={48} />
                            <p className="ph-empty-text">No prescriptions</p>
                          </div>
                        ) : prescriptions.map((rx, i) => (
                          <div key={rx.id || rx._id || i} className="ph-record">
                            <div className="ph-record-top">
                              <div className="ph-record-icon ph-record-icon-green">
                                <Pill size={16} />
                              </div>
                              <div style={{ flex: 1 }}>
                                <h5 className="ph-record-title">{rx.medication_name}</h5>
                                <p className="ph-record-meta">{formatDate(rx.created_at)} {rx.doctor_first_name ? `&bull; Dr. ${rx.doctor_first_name} ${rx.doctor_last_name}` : ''}</p>
                              </div>
                              <span className={`ph-record-badge ${rx.status === 'active' ? 'ph-badge-green' : 'ph-badge-gray'}`}>{rx.status}</span>
                            </div>
                            <div className="ph-rx-grid">
                              <div className="ph-rx-item">
                                <span className="ph-rx-label">Dosage</span>
                                <span className="ph-rx-value">{rx.dosage}</span>
                              </div>
                              <div className="ph-rx-item">
                                <span className="ph-rx-label">Frequency</span>
                                <span className="ph-rx-value">{rx.frequency}</span>
                              </div>
                              <div className="ph-rx-item">
                                <span className="ph-rx-label">Duration</span>
                                <span className="ph-rx-value">{rx.duration}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTab === 'lab-results' && (
                      <div>
                        <div className="mb-4">
                          <button
                            onClick={() => setShowLabForm(true)}
                            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                          >
                            <TestTube className="h-4 w-4 mr-2" />
                            Order Lab Test
                          </button>
                        </div>
                        {labResults.length === 0 ? (
                          <div className="ph-empty">
                            <FlaskConical size={48} />
                            <p className="ph-empty-text">No lab results</p>
                          </div>
                        ) : labResults.map((lab, i) => (
                          <div key={lab.id || lab._id || i} className="ph-record">
                            <div className="ph-record-top">
                              <div className="ph-record-icon ph-record-icon-amber">
                                <FlaskConical size={16} />
                              </div>
                              <div style={{ flex: 1 }}>
                                <h5 className="ph-record-title">{lab.test_name}</h5>
                                <p className="ph-record-meta">{formatDate(lab.ordered_date)} {lab.doctor_first_name ? `&bull; Dr. ${lab.doctor_first_name} ${lab.doctor_last_name}` : ''}</p>
                              </div>
                              <span className={`ph-record-badge ${lab.status === 'completed' ? 'ph-badge-green' : 'ph-badge-amber'}`}>{lab.status}</span>
                            </div>
                            {lab.results && (
                              <div className="ph-record-body">
                                <div className="ph-record-field">
                                  <div className="ph-record-field-label">Results</div>
                                  <div className="ph-record-field-value">{lab.results}</div>
                                </div>
                                {lab.normal_range && (
                                  <div className="ph-record-field">
                                    <div className="ph-record-field-label">Normal Range</div>
                                    <div className="ph-record-field-value">{lab.normal_range}</div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </div>

        {showLabForm && selectedPatient && (
          <LabTestForm
            patient={selectedPatient}
            doctorId={doctorId}
            onClose={() => setShowLabForm(false)}
            onSave={handleCreateLabTest}
          />
        )}
      </div>
    </>
  )
}

const LabTestForm = ({ patient, doctorId, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    patient_id: patient._id || patient.id,
    doctor_id: doctorId || '',
    test_name: '',
    test_type: '',
    description: ''
  })

  const testTypes = [
    'Blood Test', 'Urine Test', 'Stool Test', 'X-Ray', 'Ultrasound',
    'MRI', 'CT Scan', 'ECG', 'Biopsy', 'Culture', 'Serology', 'Other'
  ]

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.test_name) {
      alert('Please enter a test name')
      return
    }
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Order Lab Test</h3>
        <div className="mb-4 p-3 bg-gray-50 rounded text-sm">
          <p><strong>Patient:</strong> {patient.first_name} {patient.last_name}</p>
          <p><strong>MRN:</strong> {patient.mrn || 'N/A'}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Test Name *</label>
            <input type="text" required value={formData.test_name}
              onChange={(e) => setFormData({ ...formData, test_name: e.target.value })}
              placeholder="e.g., Complete Blood Count"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Test Type</label>
            <select value={formData.test_type}
              onChange={(e) => setFormData({ ...formData, test_type: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
              <option value="">Select Type</option>
              {testTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              placeholder="Additional details about the test"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
              Cancel
            </button>
            <button type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
              Order Test
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PatientHistory
