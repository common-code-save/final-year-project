import React, { useState, useEffect } from 'react'
import { FileText, Eye, Calendar, User, Stethoscope, Pill, TestTube, AlertCircle } from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'

const PatientRecords = () => {
  const { user } = useAuth()
  const [patientId, setPatientId] = useState(null)
  const [medicalRecords, setMedicalRecords] = useState([])
  const [diagnoses, setDiagnoses] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('records')
  const [viewRecord, setViewRecord] = useState(null)

  useEffect(() => {
    if (user?._id || user?.id) {
      fetchPatientData()
    }
  }, [user])

  const fetchPatientData = async () => {
    try {
      setLoading(true)
      const userId = user._id || user.id

      const patientRes = await api.get(`/patients/user/${userId}`).catch(() => null)
      if (!patientRes?.data) {
        setLoading(false)
        return
      }

      const patient = patientRes.data
      const pid = patient._id || patient.id
      setPatientId(pid)

      const [recordsRes, diagRes, prescRes] = await Promise.all([
        api.get(`/medical-records/patient/${pid}`).catch(() => null),
        api.get(`/diagnoses/patient/${pid}`).catch(() => null),
        api.get(`/prescriptions/patient/${pid}`).catch(() => null)
      ])

      if (recordsRes?.data?.medicalRecords) setMedicalRecords(recordsRes.data.medicalRecords)
      else if (Array.isArray(recordsRes?.data)) setMedicalRecords(recordsRes.data)

      if (diagRes?.data?.diagnoses) setDiagnoses(diagRes.data.diagnoses)
      else if (Array.isArray(diagRes?.data)) setDiagnoses(diagRes.data)

      if (prescRes?.data?.prescriptions) setPrescriptions(prescRes.data.prescriptions)
      else if (Array.isArray(prescRes?.data)) setPrescriptions(prescRes.data)

    } catch (err) {
      console.error('Error fetching patient data:', err)
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'records', label: 'Medical Records', icon: FileText, count: medicalRecords.length },
    { id: 'diagnoses', label: 'Diagnoses', icon: Stethoscope, count: diagnoses.length },
    { id: 'prescriptions', label: 'Prescriptions', icon: Pill, count: prescriptions.length }
  ]

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading your records...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">My Medical Records</h1>
        <p className="text-sm text-gray-500">View your complete medical history</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4 mr-2" />
              {tab.label}
              {tab.count > 0 && (
                <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">{tab.count}</span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Medical Records Tab */}
      {activeTab === 'records' && (
        <div className="space-y-4">
          {medicalRecords.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No medical records found</p>
            </div>
          ) : (
            medicalRecords.map(record => (
              <div key={record._id} className="bg-white shadow rounded-lg p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 capitalize">
                        {record.record_type?.replace('_', ' ')}
                      </span>
                      <span className="text-sm text-gray-500">
                        {record.record_date ? new Date(record.record_date).toLocaleDateString() : ''}
                      </span>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mt-2">{record.chief_complaint || 'No chief complaint'}</h3>
                    {record.doctor_id?.user_id && (
                      <p className="text-sm text-gray-500 mt-1">Dr. {record.doctor_id.user_id.first_name} {record.doctor_id.user_id.last_name}</p>
                    )}
                  </div>
                  <button onClick={() => setViewRecord(record)} className="text-emerald-600 hover:text-emerald-800">
                    <Eye className="h-5 w-5" />
                  </button>
                </div>
                {record.assessment && (
                  <p className="mt-3 text-sm text-gray-600 line-clamp-2">{record.assessment}</p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Diagnoses Tab */}
      {activeTab === 'diagnoses' && (
        <div className="space-y-4">
          {diagnoses.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <Stethoscope className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No diagnoses recorded</p>
            </div>
          ) : (
            diagnoses.map(diag => (
              <div key={diag._id} className="bg-white shadow rounded-lg p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        diag.status === 'active' ? 'bg-green-100 text-green-800' :
                        diag.status === 'resolved' ? 'bg-gray-100 text-gray-800' :
                        diag.status === 'chronic' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {diag.status}
                      </span>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800`}>
                        {diag.type}
                      </span>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mt-2">{diag.diagnosis_name}</h3>
                    {diag.description && <p className="text-sm text-gray-600 mt-1">{diag.description}</p>}
                    {diag.doctor_id?.user_id && (
                      <p className="text-sm text-gray-500 mt-1">Diagnosed by Dr. {diag.doctor_id.user_id.first_name} {diag.doctor_id.user_id.last_name}</p>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">
                    {diag.diagnosed_date ? new Date(diag.diagnosed_date).toLocaleDateString() : ''}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Prescriptions Tab */}
      {activeTab === 'prescriptions' && (
        <div className="space-y-4">
          {prescriptions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <Pill className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No prescriptions found</p>
            </div>
          ) : (
            prescriptions.map(presc => (
              <div key={presc._id} className="bg-white shadow rounded-lg p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        presc.status === 'active' ? 'bg-green-100 text-green-800' :
                        presc.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {presc.status}
                      </span>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mt-2">{presc.medication_name}</h3>
                    <div className="mt-2 space-y-1">
                      <p className="text-sm text-gray-600"><span className="font-medium">Dosage:</span> {presc.dosage}</p>
                      <p className="text-sm text-gray-600"><span className="font-medium">Frequency:</span> {presc.frequency}</p>
                      <p className="text-sm text-gray-600"><span className="font-medium">Duration:</span> {presc.duration}</p>
                      {presc.instructions && <p className="text-sm text-gray-600"><span className="font-medium">Instructions:</span> {presc.instructions}</p>}
                    </div>
                    {presc.doctor_id?.user_id && (
                      <p className="text-sm text-gray-500 mt-2">Prescribed by Dr. {presc.doctor_id.user_id.first_name} {presc.doctor_id.user_id.last_name}</p>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">
                    {presc.prescribed_date ? new Date(presc.prescribed_date).toLocaleDateString() : ''}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* View Record Modal */}
      {viewRecord && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Medical Record Details</h3>
            <div className="space-y-4">
              {viewRecord.chief_complaint && (
                <div><span className="text-sm font-medium text-gray-700">Chief Complaint:</span><p className="text-sm text-gray-600 mt-1">{viewRecord.chief_complaint}</p></div>
              )}
              {viewRecord.history_of_present_illness && (
                <div><span className="text-sm font-medium text-gray-700">History:</span><p className="text-sm text-gray-600 mt-1">{viewRecord.history_of_present_illness}</p></div>
              )}
              {viewRecord.physical_examination && (
                <div><span className="text-sm font-medium text-gray-700">Examination:</span><p className="text-sm text-gray-600 mt-1">{viewRecord.physical_examination}</p></div>
              )}
              {viewRecord.assessment && (
                <div><span className="text-sm font-medium text-gray-700">Assessment:</span><p className="text-sm text-gray-600 mt-1">{viewRecord.assessment}</p></div>
              )}
              {viewRecord.plan && (
                <div><span className="text-sm font-medium text-gray-700">Plan:</span><p className="text-sm text-gray-600 mt-1">{viewRecord.plan}</p></div>
              )}
            </div>
            <div className="flex justify-end mt-6">
              <button onClick={() => setViewRecord(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PatientRecords