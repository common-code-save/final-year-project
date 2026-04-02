import { format } from 'date-fns'
import { DATE_FORMATS } from './constants'

// Format date
export const formatDate = (date, dateFormat = DATE_FORMATS.DISPLAY) => {
  if (!date) return 'N/A'
  try {
    return format(new Date(date), dateFormat)
  } catch (error) {
    return 'Invalid Date'
  }
}

// Format currency
export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount)
}

// Format phone number
export const formatPhoneNumber = (phoneNumber) => {
  if (!phoneNumber) return 'N/A'
  const cleaned = phoneNumber.replace(/\D/g, '')
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/)
  if (match) {
    return `(${match[1]}) ${match[2]}-${match[3]}`
  }
  return phoneNumber
}

// Get status color classes
export const getStatusColor = (status, type = 'appointment') => {
  const statusColors = {
    appointment: {
      scheduled: 'bg-gray-100 text-gray-800',
      confirmed: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    },
    labTest: {
      ordered: 'bg-yellow-100 text-yellow-800',
      sample_collected: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    },
    prescription: {
      active: 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
    },
    pharmacy: {
      dispensed: 'bg-green-100 text-green-800',
      partial: 'bg-yellow-100 text-yellow-800',
      pending: 'bg-orange-100 text-orange-800',
    },
  }
  
  return statusColors[type]?.[status] || 'bg-gray-100 text-gray-800'
}

// Capitalize first letter
export const capitalize = (str) => {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

// Format role name
export const formatRole = (role) => {
  if (!role) return ''
  return role.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

// Generate initials
export const getInitials = (firstName, lastName) => {
  const first = firstName?.charAt(0) || ''
  const last = lastName?.charAt(0) || ''
  return `${first}${last}`.toUpperCase()
}

// Debounce function
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Validate email
export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

// Validate password strength
export const validatePassword = (password) => {
  const errors = []
  if (!password || password.length < 8) {
    errors.push('Password must be at least 8 characters long')
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter')
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter')
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number')
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain at least one special character (!@#$%^&*...)')
  }
  return { valid: errors.length === 0, errors }
}

// Get password strength label and color
export const getPasswordStrength = (password) => {
  if (!password) return { label: '', color: 'bg-gray-200', width: '0%' }
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[a-z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++

  if (score <= 2) return { label: 'Weak', color: 'bg-red-500', width: '33%' }
  if (score <= 4) return { label: 'Medium', color: 'bg-yellow-500', width: '66%' }
  return { label: 'Strong', color: 'bg-green-500', width: '100%' }
}

// Validate name - letters only (A-Z, a-z)
export const validateName = (name) => {
  if (!name || !name.trim()) return 'Name is required'
  if (!/^[A-Za-z\s]+$/.test(name.trim())) return 'Name must contain letters only'
  return null
}

// Validate email and return error message
export const validateEmail = (email) => {
  if (!email || !email.trim()) return 'Email is required'
  if (!isValidEmail(email)) return 'Please enter a valid email address'
  if (!email.trim().toLowerCase().endsWith('.com')) return 'Email must end with .com'
  return null
}

// Validate phone number
export const isValidPhone = (phone) => {
  const re = /^\d{10}$/
  return re.test(phone.replace(/\D/g, ''))
}

// Calculate age from date of birth
export const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return null
  const today = new Date()
  const birthDate = new Date(dateOfBirth)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

// Truncate text
export const truncateText = (text, maxLength) => {
  if (!text || text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

// Copy to clipboard
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    console.error('Failed to copy text: ', err)
    return false
  }
}

// Generate random color
export const generateRandomColor = () => {
  const colors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
    '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16'
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}
