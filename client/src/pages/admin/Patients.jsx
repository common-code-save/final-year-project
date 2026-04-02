import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search, User, Eye, RefreshCw, AlertCircle, FileText, Phone, Mail, MapPin, Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { api } from '../../services/api'

const Patients = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalPatients, setTotalPatients] = useState(0)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [patientDetail, setPatientDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const limit = 15

  const fetchPatients = useCallback(async (page = 1, search = '') => {
    setLoading(true)
    setError(null)
    try {
      const params = { page, limit }
      if (search) params.search = search
      const result = await api.get('/patients', { params })
      if (result?.data) {
        const data = Array.isArray(result.data) ? result.data
          : Array.isArray(result.data.patients) ? result.data.patients
          : []
        setPatients(data)
        if (result.pagination) {
          setTotalPages(result.pagination.pages || 1)
          setTotalPatients(result.pagination.total || 0)
        }
      }
    } catch (err) {
      console.error('Failed to fetch patients:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPatients(currentPage, searchTerm)
  }, [currentPage, fetchPatients])

  const handleSearch = (e) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchPatients(1, searchTerm)
  }

  const handleViewPatient = async (patientId) => {
    setSelectedPatient(patientId)
    setDetailLoading(true)
    try {
      const result = await api.get(`/patients/${patientId}`)
      if (result?.data) {
        setPatientDetail(result.data)
      }
    } catch (err) {
      console.error('Failed to fetch patient detail:', err)
    } finally {
      setDetailLoading(false)
    }
  }

  const handleCloseDetail = () => {
    setSelectedPatient(null)
    setPatientDetail(null)
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    })
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patient Record Oversight</h1>
          <p className="text-sm text-gray-500 mt-1">
            {totalPatients > 0 ? `${totalPatients} patients registered` : 'Loading patients...'}
          </p>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 text-gray-600 hover:text-gray-900 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
        >
          Dashboard
        </button>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, MRN, student ID, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            Search
          </button>
          {searchTerm && (
            <button
              type="button"
              onClick={() => { setSearchTerm(''); setCurrentPage(1); fetchPatients(1, ''); }}
              className="px-4 py-2.5 text-gray-500 hover:text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm"
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-red-500" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Patients Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="h-8 w-8 text-gray-300 animate-spin" />
          </div>
        ) : patients.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <User className="h-12 w-12 text-gray-200 mb-3" />
            <p className="text-gray-500 font-medium">No patients found</p>
            {searchTerm && <p className="text-gray-400 text-sm mt-1">Try adjusting your search criteria</p>}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Patient</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">MRN</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Student ID</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Age</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Gender</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Registered</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {patients.map((patient) => (
                    <tr key={patient._id || patient.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-sm font-bold">
                            {(patient.first_name?.[0] || '')}{(patient.last_name?.[0] || '')}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{patient.first_name} {patient.last_name}</p>
                            <p className="text-xs text-gray-400">{patient.email || 'No email'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">{patient.mrn || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{patient.student_id || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{patient.age || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700 capitalize">
                          {patient.gender || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{patient.phone || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(patient.created_at)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleViewPatient(patient._id || patient.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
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
                  Showing {((currentPage - 1) * limit) + 1} to {Math.min(currentPage * limit, totalPatients)} of {totalPatients} patients
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-4 w-4 text-gray-600" />
                  </button>
                  <span className="text-sm text-gray-600 px-3">
                    Page {currentPage} of {totalPages}
                  </span>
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

      {/* Patient Detail Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={handleCloseDetail}>
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {detailLoading ? (
              <div className="flex items-center justify-center py-16">
                <RefreshCw className="h-8 w-8 text-gray-300 animate-spin" />
              </div>
            ) : patientDetail ? (
              <>
                <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                  <h2 className="text-lg font-bold text-gray-900">Patient Details</h2>
                  <button onClick={handleCloseDetail} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
                </div>
                <div className="p-6 space-y-6">
                  {/* Patient Header */}
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xl font-bold">
                      {(patientDetail.first_name?.[0] || '')}{(patientDetail.last_name?.[0] || '')}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{patientDetail.first_name} {patientDetail.last_name}</h3>
                      <p className="text-sm text-gray-500 font-mono">MRN: {patientDetail.mrn || 'N/A'}</p>
                    </div>
                  </div>

                  {/* Info Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <InfoItem icon={User} label="Age" value={patientDetail.age || 'N/A'} />
                    <InfoItem icon={User} label="Gender" value={patientDetail.gender ? patientDetail.gender.charAt(0).toUpperCase() + patientDetail.gender.slice(1) : 'N/A'} />
                    <InfoItem icon={Phone} label="Phone" value={patientDetail.phone || 'N/A'} />
                    <InfoItem icon={Mail} label="Email" value={patientDetail.email || 'N/A'} />
                    <InfoItem icon={MapPin} label="Campus" value={patientDetail.campus || 'N/A'} />
                    <InfoItem icon={FileText} label="Department" value={patientDetail.department || 'N/A'} />
                    <InfoItem icon={MapPin} label="Dorm" value={patientDetail.dorm_no ? `Dorm ${patientDetail.dorm_no}, Block ${patientDetail.block_no || 'N/A'}` : 'N/A'} />
                    <InfoItem icon={FileText} label="Student ID" value={patientDetail.student_id || 'N/A'} />
                    <InfoItem icon={Calendar} label="Registered" value={formatDate(patientDetail.created_at)} />
                    <InfoItem icon={Calendar} label="Last Updated" value={formatDate(patientDetail.updated_at)} />
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center py-16">
                <p className="text-gray-500">Patient not found</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
    <Icon className="h-4 w-4 text-gray-400 flex-shrink-0" />
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-800">{value}</p>
    </div>
  </div>
)

export default Patients
