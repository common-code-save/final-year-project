import React, { useState, useEffect } from 'react';
import { Trash2, Edit, UserPlus, Key, Shield, ShieldCheck, ArrowLeft, CheckCircle, AlertCircle, Clock, XCircle, Users as UsersIcon, Search, Filter, User, FileText, Activity } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { ROLE_ICONS } from '../../utils/constants';
import { validateEmail, validatePassword, getPasswordStrength, validateName } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    password: '',
    role: 'doctor',
    first_name: '',
    last_name: ''
  });
  const [newUserPhoto, setNewUserPhoto] = useState(null);
  const [newUserPhotoPreview, setNewUserPhotoPreview] = useState(null);
  const newUserPhotoRef = React.useRef(null);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showResetPwdModal, setShowResetPwdModal] = useState(false);
  const [showAssignRoleModal, setShowAssignRoleModal] = useState(false);
  const [showToggleStatusModal, setShowToggleStatusModal] = useState(false);
  const [approvalFilter, setApprovalFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const action = searchParams.get('action');
    if (action === 'create') setShowModal(true);
    const filterParam = searchParams.get('filter');
    if (filterParam && ['all', 'pending', 'approved', 'rejected'].includes(filterParam)) {
      setApprovalFilter(filterParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const result = await api.get('/users');
        if (!result) return;
        const usersList = Array.isArray(result.data) ? result.data
          : Array.isArray(result.data?.users) ? result.data.users
          : Array.isArray(result) ? result : [];
        setUsers(usersList);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleAddUser = async (e) => {
    e.preventDefault();

    // Validate first name - letters only
    const firstNameError = validateName(newUser.first_name);
    if (firstNameError) {
      toast.error(firstNameError);
      return;
    }

    // Validate last name - letters only
    const lastNameError = validateName(newUser.last_name);
    if (lastNameError) {
      toast.error(lastNameError);
      return;
    }

    // Validate email
    const emailError = validateEmail(newUser.email);
    if (emailError) {
      toast.error(emailError);
      return;
    }

    // Validate password
    const passwordValidation = validatePassword(newUser.password);
    if (!passwordValidation.valid) {
      toast.error(passwordValidation.errors.join('. '));
      return;
    }

    try {
      const result = await api.post('/users', newUser);
      if (!result) return;
      const createdUser = result.data?.user || result.data || result;

      if (newUserPhoto && (createdUser?._id || createdUser?.id)) {
        try {
          const fd = new FormData();
          fd.append('profile_picture', newUserPhoto);
          await api.upload(`/users/${createdUser._id || createdUser.id}/profile-picture`, fd);
        } catch (uploadErr) {
          console.error('Photo upload failed:', uploadErr);
        }
      }

      // Always refresh from database to get the latest data
      const refreshed = await api.get('/users');
      if (refreshed) {
        const usersList = Array.isArray(refreshed.data) ? refreshed.data
          : Array.isArray(refreshed.data?.users) ? refreshed.data.users : [];
        setUsers(usersList);
      }

      setShowModal(false);
      setNewUser({ username: '', email: '', password: '', role: 'doctor', first_name: '', last_name: '' });
      setNewUserPhoto(null);
      setNewUserPhotoPreview(null);
      toast.success('User created successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to create user');
    }
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;

    // Validate first name - letters only
    if (selectedUser.first_name) {
      const firstNameError = validateName(selectedUser.first_name);
      if (firstNameError) {
        toast.error(firstNameError);
        return;
      }
    }

    // Validate last name - letters only
    if (selectedUser.last_name) {
      const lastNameError = validateName(selectedUser.last_name);
      if (lastNameError) {
        toast.error(lastNameError);
        return;
      }
    }

    // Validate email
    const emailError = validateEmail(selectedUser.email);
    if (emailError) {
      toast.error(emailError);
      return;
    }

    // Validate password only if provided
    if (selectedUser.password && selectedUser.password.trim() !== '') {
      const passwordValidation = validatePassword(selectedUser.password);
      if (!passwordValidation.valid) {
        toast.error(passwordValidation.errors.join('. '));
        return;
      }
    }

    try {
      const updateData = { ...selectedUser };
      if (!updateData.password || updateData.password.trim() === '') {
        delete updateData.password;
      }
      const userId = updateData._id || updateData.id;
      const result = await api.patch(`/users/${userId}`, updateData);
      if (!result) return;

      // Refresh user list from database to get the latest data
      const refreshed = await api.get('/users');
      if (refreshed) {
        const usersList = Array.isArray(refreshed.data) ? refreshed.data
          : Array.isArray(refreshed.data?.users) ? refreshed.data.users : [];
        setUsers(usersList);
      }

      setShowEditModal(false);
      setSelectedUser(null);
      toast.success('User updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to update user');
    }
  };

  const handleApproveUser = async (userId) => {
    if (!window.confirm('Are you sure you want to approve this user? This will activate their account.')) return;
    try {
      const result = await api.patch(`/users/${userId}/status`, { status: 'approved' });
      if (!result) return;

      // Refresh user list from database to get the latest data
      const refreshed = await api.get('/users');
      if (refreshed) {
        const usersList = Array.isArray(refreshed.data) ? refreshed.data
          : Array.isArray(refreshed.data?.users) ? refreshed.data.users : [];
        setUsers(usersList);
      }

      toast.success('User approved and activated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to approve user');
    }
  };

  const handleRejectUser = async (userId) => {
    if (!window.confirm('Are you sure you want to reject this user? This will also deactivate their account and revoke their login access.')) return;
    try {
      const result = await api.patch(`/users/${userId}/status`, { status: 'rejected' });
      if (!result) return;

      // Refresh user list from database to get the latest data
      const refreshed = await api.get('/users');
      if (refreshed) {
        const usersList = Array.isArray(refreshed.data) ? refreshed.data
          : Array.isArray(refreshed.data?.users) ? refreshed.data.users : [];
        setUsers(usersList);
      }

      toast.success('User rejected and deactivated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to reject user');
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesFilter = approvalFilter === 'all' || u.approval_status === approvalFilter;
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesSearch = searchTerm === '' ||
      `${u.first_name} ${u.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesRole && matchesSearch;
  });

  const pendingCount = users.filter(u => u.approval_status === 'pending').length;
  const approvedCount = users.filter(u => u.approval_status === 'approved').length;
  const rejectedCount = users.filter(u => u.approval_status === 'rejected').length;
  const activeCount = users.filter(u => u.is_active).length;
  const inactiveCount = users.filter(u => !u.is_active).length;

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-700 border border-purple-200';
      case 'doctor': return 'bg-blue-100 text-blue-700 border border-blue-200';
      case 'nurse': return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
      case 'lab_technician': return 'bg-amber-100 text-amber-700 border border-amber-200';
      case 'pharmacist': return 'bg-cyan-100 text-cyan-700 border border-cyan-200';
      case 'receptionist': return 'bg-pink-100 text-pink-700 border border-pink-200';
      default: return 'bg-gray-100 text-gray-600 border border-gray-200';
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'lab_technician': return 'Lab Tech';
      default: return role?.charAt(0).toUpperCase() + role?.slice(1);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin-slow mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Users...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="card text-center max-w-md">
        <AlertCircle size={48} className="text-blue-500 mx-auto mb-4" />
         <p className="text-blue-600 font-semibold text-lg">Error loading users</p>
        <p className="text-gray-500 mt-2">{error}</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 lg:p-8 w-full animate-fadeInUp">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <UsersIcon size={20} className="text-white" />
            </div>
            User Management
          </h1>
          <p className="page-subtitle">Manage system users, approve registrations, and assign roles</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="btn btn-secondary btn-md"
          >
            <ArrowLeft size={16} /> Dashboard
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="btn btn-primary btn-md"
          >
            <UserPlus size={16} /> Add New User
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 stagger-children">
        <div className="stat-card animate-fadeInUp">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <UsersIcon size={18} className="text-white" />
            </div>
            <div>
              <div className="stat-value text-2xl">{users.length}</div>
              <div className="stat-label">Total Users</div>
            </div>
          </div>
        </div>
        <div className="stat-card animate-fadeInUp">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
               <Clock size={18} className="text-white" />
            </div>
            <div>
              <div className="stat-value text-2xl">{pendingCount}</div>
              <div className="stat-label">Pending</div>
            </div>
          </div>
        </div>
        <div className="stat-card animate-fadeInUp">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
               <CheckCircle size={18} className="text-white" />
            </div>
            <div>
              <div className="stat-value text-2xl">{approvedCount}</div>
              <div className="stat-label">Approved</div>
            </div>
          </div>
        </div>
        <div className="stat-card animate-fadeInUp">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
               <XCircle size={18} className="text-white" />
            </div>
            <div>
              <div className="stat-value text-2xl">{rejectedCount}</div>
              <div className="stat-label">Rejected</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="card mb-6 p-4">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, username, or email..."
              className="input pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter size={14} className="text-gray-400" />
            {[
              { key: 'all', label: 'All', count: users.length, activeClass: 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25', inactiveClass: 'bg-gray-100 text-gray-600 hover:bg-gray-200' },
              { key: 'pending', label: 'Pending', count: pendingCount, icon: <Clock size={13} />, activeClass: 'bg-gradient-to-r from-blue-400 to-blue-500 text-white shadow-lg shadow-blue-500/25', inactiveClass: 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/60' },
              { key: 'approved', label: 'Approved', count: approvedCount, icon: <CheckCircle size={13} />, activeClass: 'bg-gradient-to-r from-blue-400 to-blue-600 text-white shadow-lg shadow-blue-500/25', inactiveClass: 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/60' },
              { key: 'rejected', label: 'Rejected', count: rejectedCount, icon: <XCircle size={13} />, activeClass: 'bg-gradient-to-r from-blue-400 to-blue-600 text-white shadow-lg shadow-blue-500/25', inactiveClass: 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/60' },
            ].map(({ key, label, count, icon, activeClass, inactiveClass }) => (
              <button
                key={key}
                onClick={() => setApprovalFilter(key)}
                className={`filter-pill ${approvalFilter === key ? `${activeClass} filter-pill-active` : inactiveClass}`}
              >
                {icon} {label} ({count})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Role Filter Bar */}
      <div className="card mb-6 p-4">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="flex items-center gap-2">
            <Shield size={14} className="text-gray-400" />
            <span className="text-sm font-medium text-gray-500">Role:</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { key: 'all', label: 'All Roles', count: users.length },
              { key: 'doctor', label: 'Doctors', count: users.filter(u => u.role === 'doctor').length },
              { key: 'nurse', label: 'Nurses', count: users.filter(u => u.role === 'nurse').length },
              { key: 'lab_technician', label: 'Lab Techs', count: users.filter(u => u.role === 'lab_technician').length },
              { key: 'pharmacist', label: 'Pharmacists', count: users.filter(u => u.role === 'pharmacist').length },
              { key: 'receptionist', label: 'Receptionists', count: users.filter(u => u.role === 'receptionist').length },
              { key: 'admin', label: 'Admins', count: users.filter(u => u.role === 'admin').length },
            ].map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setRoleFilter(key)}
                className={`filter-pill ${roleFilter === key
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25 filter-pill-active'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
              >
                {label} ({count})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="table-container">
        <table className="min-w-full">
          <thead className="table-header">
            <tr>
              <th>Name</th>
              <th>Username</th>
              <th>Role</th>
              <th>Email</th>
              <th>Approval</th>
              <th>Account</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100/80">
            {filteredUsers.map((user, index) => (
              <tr
                key={user._id || user.id}
                className={`table-row animate-fadeInUp cursor-pointer ${selectedUser && (selectedUser._id || selectedUser.id) === (user._id || user.id) ? 'bg-blue-50' : ''}`}
                style={{ animationDelay: `${index * 40}ms` }}
                onClick={() => setSelectedUser(selectedUser && (selectedUser._id || selectedUser.id) === (user._id || user.id) ? null : user)}
              >
                <td className="table-cell">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 shadow-md">
                      {user.profile_picture ? (
                        <img
                          src={`http://localhost:5000${user.profile_picture}`}
                          alt="Profile"
                          className="w-full h-full object-cover"
                          width={36}
                          height={36}
                        />
                      ) : ROLE_ICONS[user.role] ? (
                        <img
                          src={ROLE_ICONS[user.role]}
                          alt={user.role}
                          className="w-full h-full object-cover"
                          width={36}
                          height={36}
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center text-gray-400">
                          <User size={16} />
                        </div>
                      )}
                    </div>
                    <span className="font-semibold text-gray-900">{user.first_name} {user.last_name}</span>
                  </div>
                </td>
                <td className="table-cell text-gray-500 font-mono text-xs">{user.username}</td>
                <td className="table-cell">
                  <span className={`badge ${getRoleBadgeClass(user.role)}`}>
                    {getRoleLabel(user.role)}
                  </span>
                </td>
                <td className="table-cell text-gray-500">{user.email}</td>
                <td className="table-cell">
                  {user.approval_status === 'approved' ? (
                    <span className="badge badge-blue">
                      <CheckCircle size={12} /> Approved
                    </span>
                  ) : user.approval_status === 'rejected' ? (
                    <span className="badge badge-blue">
                      <XCircle size={12} /> Rejected
                    </span>
                  ) : (
                    <span className="badge badge-blue animate-pulse-soft">
                      <Clock size={12} /> Pending
                    </span>
                  )}
                </td>
                <td className="table-cell">
                  {user.is_active ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-gray-50 text-gray-500 border border-gray-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                      Inactive
                    </span>
                  )}
                </td>
                <td className="table-cell">
                   <div className="flex items-center justify-end gap-2">
                    {user.approval_status === 'pending' && (
                      <>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleApproveUser(user._id || user.id); }}
                          className="action-btn btn-success"
                        >
                          <CheckCircle size={13} /> Approve
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRejectUser(user._id || user.id); }}
                        className="action-btn btn-danger"
                      >
                        <XCircle size={13} /> Reject
                      </button>
                    </>
                  )}
                  {user.approval_status === 'rejected' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleApproveUser(user._id || user.id); }}
                      className="action-btn btn-success"
                    >
                      <CheckCircle size={13} /> Approve
                    </button>
                  )}
                  {user.approval_status === 'approved' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleRejectUser(user._id || user.id); }}
                      className="action-btn bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200/60"
                    >
                        <XCircle size={13} /> Reject
                      </button>
                    )}
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedUser(user); setShowEditModal(true); }}
                      className="action-btn bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200/60"
                    >
                      <Edit size={13} /> Edit
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedUser(user); setShowDeleteModal(true); }}
                      className="action-btn bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200/60"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                      <UsersIcon size={28} className="text-gray-400" />
                    </div>
                    <p className="text-gray-500 font-medium">No users found</p>
                    <p className="text-gray-400 text-sm">Try adjusting your search or filter criteria</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content max-w-md">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <UserPlus size={18} className="text-white" />
              </div>
              <h2 className="modal-title !mb-0">Add New System User</h2>
            </div>
            <form onSubmit={handleAddUser} className="space-y-4">
              {/* Profile Picture Upload */}
              <div className="flex justify-center">
                <div className="relative">
                  {newUserPhotoPreview ? (
                    <img
                      src={newUserPhotoPreview}
                      alt="Preview"
                      className="w-20 h-20 rounded-xl object-cover shadow-md border-2 border-gray-200"
                    />
                  ) : ROLE_ICONS[newUser.role] ? (
                    <div
                      onClick={() => newUserPhotoRef.current?.click()}
                      className="w-20 h-20 rounded-xl bg-gray-50 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-all overflow-hidden"
                    >
                      <img
                        src={ROLE_ICONS[newUser.role]}
                        alt={newUser.role}
                        className="w-12 h-12 object-contain"
                      />
                    </div>
                  ) : (
                    <input
                      ref={newUserPhotoRef}
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setNewUserPhoto(file);
                          const reader = new FileReader();
                          reader.onload = (ev) => setNewUserPhotoPreview(ev.target.result);
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                  )}
                  {newUserPhotoPreview && (
                    <button
                      type="button"
                      onClick={() => newUserPhotoRef.current?.click()}
                      className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-full flex items-center justify-center text-gray-600 shadow-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                      title="Change photo"
                    >
                      <Edit size={12} />
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">First Name</label>
                  <input
                    placeholder="John"
                    className={`input ${newUser.first_name && validateName(newUser.first_name) ? 'border-red-300 bg-red-50' : ''}`}
                    value={newUser.first_name}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
                      const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                      setNewUser({ ...newUser, first_name: capitalized });
                    }}
                    required
                  />
                  {newUser.first_name && validateName(newUser.first_name) && (
                    <p className="text-xs text-red-500 mt-1">{validateName(newUser.first_name)}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Last Name</label>
                  <input
                    placeholder="Doe"
                    className={`input ${newUser.last_name && validateName(newUser.last_name) ? 'border-red-300 bg-red-50' : ''}`}
                    value={newUser.last_name}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
                      const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                      setNewUser({ ...newUser, last_name: capitalized });
                    }}
                    required
                  />
                  {newUser.last_name && validateName(newUser.last_name) && (
                    <p className="text-xs text-red-500 mt-1">{validateName(newUser.last_name)}</p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
                <input
                  placeholder="johndoe"
                  className="input"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <input
                  type="email"
                  placeholder="john@example.com"
                  className={`input ${newUser.email && validateEmail(newUser.email) ? 'border-red-300 bg-red-50' : ''}`}
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
                {newUser.email && validateEmail(newUser.email) && (
                  <p className="text-xs text-red-500 mt-1">{validateEmail(newUser.email)}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <input
                  type="password"
                  placeholder="Min 8 characters"
                  className={`input ${newUser.password && !validatePassword(newUser.password).valid ? 'border-red-300 bg-red-50' : ''}`}
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                  minLength={8}
                />
                {newUser.password && (
                  <div className="mt-1.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${getPasswordStrength(newUser.password).color}`} style={{ width: getPasswordStrength(newUser.password).width }} />
                      </div>
                      <span className={`text-xs font-medium ${getPasswordStrength(newUser.password).color.replace('bg-', 'text-')}`}>
                        {getPasswordStrength(newUser.password).label}
                      </span>
                    </div>
                    {validatePassword(newUser.password).errors.length > 0 && (
                      <ul className="text-xs text-red-500 mt-1 space-y-0.5">
                        {validatePassword(newUser.password).errors.map((err, i) => <li key={i}>- {err}</li>)}
                      </ul>
                    )}
                  </div>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  Must contain: uppercase, lowercase, number, and special character (!@#$%^&amp;*...)
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Role</label>
                <select
                  className="select"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="doctor">Doctor</option>
                  <option value="nurse">Nurse</option>
                  <option value="lab_technician">Lab Technician</option>
                  <option value="pharmacist">Pharmacist</option>
                  <option value="receptionist">Receptionist</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setNewUserPhoto(null); setNewUserPhotoPreview(null); }}
                  className="btn btn-secondary btn-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-md"
                >
                  <UserPlus size={16} /> Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="modal-overlay">
          <div className="modal-content max-w-lg max-h-[85vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <Edit size={18} className="text-white" />
              </div>
              <h2 className="modal-title !mb-0">Edit User</h2>
            </div>
            <form onSubmit={handleEditUser} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">First Name</label>
                  <input
                    placeholder="First Name"
                    className={`input ${selectedUser.first_name && validateName(selectedUser.first_name) ? 'border-red-300 bg-red-50' : ''}`}
                    value={selectedUser.first_name || ''}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
                      const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                      setSelectedUser({ ...selectedUser, first_name: capitalized });
                    }}
                  />
                  {selectedUser.first_name && validateName(selectedUser.first_name) && (
                    <p className="text-xs text-red-500 mt-1">{validateName(selectedUser.first_name)}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Last Name</label>
                  <input
                    placeholder="Last Name"
                    className={`input ${selectedUser.last_name && validateName(selectedUser.last_name) ? 'border-red-300 bg-red-50' : ''}`}
                    value={selectedUser.last_name || ''}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
                      const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                      setSelectedUser({ ...selectedUser, last_name: capitalized });
                    }}
                  />
                  {selectedUser.last_name && validateName(selectedUser.last_name) && (
                    <p className="text-xs text-red-500 mt-1">{validateName(selectedUser.last_name)}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
                  <input
                    placeholder="Username"
                    className="input"
                    value={selectedUser.username || ''}
                    onChange={(e) => setSelectedUser({ ...selectedUser, username: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                  <input
                    type="email"
                    placeholder="Email"
                    className={`input ${selectedUser.email && validateEmail(selectedUser.email) ? 'border-red-300 bg-red-50' : ''}`}
                    value={selectedUser.email || ''}
                    onChange={(e) => setSelectedUser({ ...selectedUser, email: e.target.value })}
                  />
                  {selectedUser.email && validateEmail(selectedUser.email) && (
                    <p className="text-xs text-red-500 mt-1">{validateEmail(selectedUser.email)}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                  <input
                    placeholder="Phone number"
                    className="input"
                    value={selectedUser.phone || ''}
                    onChange={(e) => setSelectedUser({ ...selectedUser, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Gender</label>
                  <select
                    className="select"
                    value={selectedUser.gender || ''}
                    onChange={(e) => setSelectedUser({ ...selectedUser, gender: e.target.value })}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Date of Birth</label>
                  <input
                    type="date"
                    className="input"
                    value={selectedUser.date_of_birth ? selectedUser.date_of_birth.split('T')[0] : ''}
                    onChange={(e) => setSelectedUser({ ...selectedUser, date_of_birth: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Role</label>
                  <select
                    className="select"
                    value={selectedUser.role || ''}
                    onChange={(e) => setSelectedUser({ ...selectedUser, role: e.target.value })}
                  >
                    <option value="doctor">Doctor</option>
                    <option value="nurse">Nurse</option>
                    <option value="lab_technician">Lab Technician</option>
                    <option value="pharmacist">Pharmacist</option>
                    <option value="receptionist">Receptionist</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
                <input
                  placeholder="Address"
                  className="input"
                  value={selectedUser.address || ''}
                  onChange={(e) => setSelectedUser({ ...selectedUser, address: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                <input
                  type="password"
                  placeholder="Leave blank to keep current password"
                  className={`input ${selectedUser.password && selectedUser.password.trim() !== '' && !validatePassword(selectedUser.password).valid ? 'border-red-300 bg-red-50' : ''}`}
                  value={selectedUser.password || ''}
                  onChange={(e) => setSelectedUser({ ...selectedUser, password: e.target.value })}
                />
                {selectedUser.password && selectedUser.password.trim() !== '' && (
                  <div className="mt-1.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${getPasswordStrength(selectedUser.password).color}`} style={{ width: getPasswordStrength(selectedUser.password).width }} />
                      </div>
                      <span className={`text-xs font-medium ${getPasswordStrength(selectedUser.password).color.replace('bg-', 'text-')}`}>
                        {getPasswordStrength(selectedUser.password).label}
                      </span>
                    </div>
                    {validatePassword(selectedUser.password).errors.length > 0 && (
                      <ul className="text-xs text-red-500 mt-1 space-y-0.5">
                        {validatePassword(selectedUser.password).errors.map((err, i) => <li key={i}>- {err}</li>)}
                      </ul>
                    )}
                  </div>
                )}
                <p className="text-xs text-gray-400 mt-1">Leave empty to keep the current password unchanged</p>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button type="button" onClick={() => { setShowEditModal(false); setSelectedUser(null); }} className="btn btn-secondary btn-md">Cancel</button>
                <button type="submit" className="btn btn-primary btn-md">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedUser && (
        <div className="modal-overlay">
          <div className="modal-content max-w-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/25">
                <Trash2 size={18} className="text-white" />
              </div>
              <h2 className="modal-title !mb-0">Delete User</h2>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <strong>{selectedUser.first_name} {selectedUser.last_name}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setShowDeleteModal(false); setSelectedUser(null); }}
                className="btn btn-secondary btn-md"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await api.delete(`/users/${selectedUser._id || selectedUser.id}`);
                    setUsers(users.filter(user => (user._id || user.id) !== (selectedUser._id || selectedUser.id)));
                    toast.success('User deleted successfully');
                    setShowDeleteModal(false);
                    setSelectedUser(null);
                  } catch (err) {
                    toast.error(err.message || 'Failed to delete user');
                  }
                }}
                className="btn btn-primary btn-md bg-red-600 hover:bg-red-700 border-red-600"
              >
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetPwdModal && selectedUser && (
        <div className="modal-overlay">
          <div className="modal-content max-w-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <Key size={18} className="text-white" />
              </div>
              <h2 className="modal-title !mb-0">Reset Password</h2>
            </div>
            <p className="text-gray-600 mb-6">
              Reset password for <strong>{selectedUser.first_name} {selectedUser.last_name}</strong>? A password reset email will be sent.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setShowResetPwdModal(false); setSelectedUser(null); }}
                className="btn btn-secondary btn-md"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await api.post(`/users/${selectedUser._id || selectedUser.id}/reset-password`);
                    toast.success('Password reset email sent successfully');
                    setShowResetPwdModal(false);
                    setSelectedUser(null);
                  } catch (err) {
                    toast.error(err.message || 'Failed to reset password');
                  }
                }}
                className="btn btn-primary btn-md"
              >
                <Key size={16} /> Reset Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Role Modal */}
      {showAssignRoleModal && selectedUser && (
        <div className="modal-overlay">
          <div className="modal-content max-w-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <Shield size={18} className="text-white" />
              </div>
              <h2 className="modal-title !mb-0">Assign Role</h2>
            </div>
            <p className="text-gray-600 mb-4">
              Select a new role for <strong>{selectedUser.first_name} {selectedUser.last_name}</strong>.
            </p>
            <select
              value={selectedUser.role}
              onChange={(e) => setSelectedUser({ ...selectedUser, role: e.target.value })}
              className="select w-full mb-6"
            >
              <option value="doctor">Doctor</option>
              <option value="nurse">Nurse</option>
              <option value="lab_technician">Lab Tech</option>
              <option value="pharmacist">Pharmacist</option>
              <option value="receptionist">Receptionist</option>
              <option value="admin">Admin</option>
            </select>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setShowAssignRoleModal(false); setSelectedUser(null); }}
                className="btn btn-secondary btn-md"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    await api.patch(`/users/${selectedUser._id || selectedUser.id}`, { role: selectedUser.role });
                    setUsers(users.map(u => (u._id || u.id) === (selectedUser._id || selectedUser.id) ? { ...u, role: selectedUser.role } : u));
                    toast.success('Role updated successfully');
                    setShowAssignRoleModal(false);
                    setSelectedUser(null);
                  } catch (err) {
                    toast.error(err.message || 'Failed to update role');
                  }
                }}
                className="btn btn-primary btn-md"
              >
                <Shield size={16} /> Update Role
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Status Modal */}
      {showToggleStatusModal && selectedUser && (
        <div className="modal-overlay">
          <div className="modal-content max-w-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <ShieldCheck size={18} className="text-white" />
              </div>
              <h2 className="modal-title !mb-0">{selectedUser.is_active ? 'Deactivate' : 'Activate'} User</h2>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to {selectedUser.is_active ? 'deactivate' : 'activate'} <strong>{selectedUser.first_name} {selectedUser.last_name}</strong>?
              {selectedUser.is_active ? ' This will revoke their login access.' : ' This will restore their login access.'}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setShowToggleStatusModal(false); setSelectedUser(null); }}
                className="btn btn-secondary btn-md"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    const result = await api.patch(`/users/${selectedUser._id || selectedUser.id}/toggle-status`);
                    if (result) {
                      setUsers(users.map(u => (u._id || u.id) === (selectedUser._id || selectedUser.id) ? { ...u, is_active: result.data.is_active } : u));
                      toast.success(result.message || 'User status updated successfully');
                    }
                    setShowToggleStatusModal(false);
                    setSelectedUser(null);
                  } catch (err) {
                    toast.error(err.message || 'Failed to update user status');
                  }
                }}
                className="btn btn-primary btn-md"
              >
                <ShieldCheck size={16} /> {selectedUser.is_active ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions Bar */}
      <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-gray-100">
        <button onClick={() => setShowModal(true)} className="action-btn bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200/60">
          <UserPlus size={14} /> Add User
        </button>
        <button onClick={() => navigate('/audit-logs')} className="action-btn bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200/60">
          <FileText size={14} /> View Audit Logs
        </button>
        {selectedUser && (
          <>
            <button onClick={() => setShowResetPwdModal(true)} className="action-btn bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/60">
              <Key size={14} /> Reset Password
            </button>
            <button onClick={() => setShowAssignRoleModal(true)} className="action-btn bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/60">
              <Shield size={14} /> Assign Role
            </button>
            <button onClick={() => setShowToggleStatusModal(true)} className="action-btn bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/60">
              <ShieldCheck size={14} /> {selectedUser.is_active ? 'Deactivate' : 'Activate'}
            </button>
          </>
        )}
        {!selectedUser && (
          <span className="text-xs text-gray-400 self-center ml-2">Select a user from the table for more actions</span>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;