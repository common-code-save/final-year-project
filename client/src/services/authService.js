import { api } from './api'

const authService = {
  // Login user
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    return response.data
  },

  // Register user
  register: async (userData) => {
    const response = await api.post('/auth/register', userData)
    return response.data
  },

  // Get current user
  getCurrentUser: async () => {
    const response = await api.get('/auth/me')
    return response.data
  },

  // Update profile
  updateProfile: async (userData) => {
    const response = await api.put('/auth/profile', userData)
    return response.data
  },

  // Change password
  changePassword: async (passwordData) => {
    const response = await api.put('/auth/change-password', passwordData)
    return response.data
  },

  // Upload profile picture
  uploadProfilePicture: async (userId, file) => {
    const formData = new FormData()
    formData.append('profile_picture', file)
    const response = await api.upload(`/users/${userId}/profile-picture`, formData)
    return response
  },

  // Logout (client-side only)
  logout: () => {
    localStorage.removeItem('token')
    window.location.href = '/login'
  }
}

export default authService
