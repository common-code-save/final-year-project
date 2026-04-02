import React, { createContext, useContext, useReducer, useEffect } from 'react'
import authService from '../services/authService'

const AuthContext = createContext()

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        loading: true,
        error: null
      }
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        loading: false,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        error: null
      }
    case 'LOGIN_FAILURE':
      return {
        ...state,
        loading: false,
        user: null,
        token: null,
        isAuthenticated: false,
        error: action.payload
      }
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null
      }
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      }
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      }
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      }
    default:
      return state
  }
}

const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: localStorage.getItem('isLoggedIn') === 'true',
  loading: true, // Start with loading true
  error: null
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token')
      const userStr = localStorage.getItem('user')
      const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
      
      if (isLoggedIn && token && userStr) {
        try {
          const user = JSON.parse(userStr)
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: {
              user: user,
              token: token
            }
          })
        } catch (error) {
          console.error('Error parsing user data:', error)
          dispatch({ type: 'SET_LOADING', payload: false })
        }
      } else {
        dispatch({ type: 'SET_LOADING', payload: false })
      }
    }

    // Add a safety timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      if (state.loading) {
        console.log('Auth check timeout - setting loading to false')
        dispatch({ type: 'SET_LOADING', payload: false })
      }
    }, 3000) // 3 second timeout

    checkAuth()

    const handleStorageChange = (e) => {
      if (e.key === 'token' || e.key === 'isLoggedIn' || e.key === 'user') {
        checkAuth()
      }
    }

    window.addEventListener('storage', handleStorageChange)
    
    return () => {
      clearTimeout(timeoutId)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [state.loading])

  const login = (userData, token) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('isLoggedIn', 'true')
    localStorage.setItem('role', userData.role)
    
    dispatch({
      type: 'LOGIN_SUCCESS',
      payload: {
        user: userData,
        token: token
      }
    })
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('role')
    dispatch({ type: 'LOGOUT' })
  }

  const updateUser = (userData) => {
    dispatch({
      type: 'UPDATE_USER',
      payload: userData
    })
    // Also persist to localStorage
    const stored = JSON.parse(localStorage.getItem('user') || '{}')
    localStorage.setItem('user', JSON.stringify({ ...stored, ...userData }))
  }

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' })
  }

  const simpleLogin = (userRole) => {
    localStorage.setItem('isLoggedIn', 'true')
    localStorage.setItem('role', userRole)
    
    const mockUser = {
      id: 1,
      username: userRole,
      role: userRole,
      first_name: userRole.charAt(0).toUpperCase() + userRole.slice(1),
      last_name: 'User',
      email: `${userRole}@example.com`
    }
    
    dispatch({
      type: 'LOGIN_SUCCESS',
      payload: {
        user: mockUser,
        token: 'mock-token'
      }
    })
  }

  const value = {
    ...state,
    login,
    logout,
    updateUser,
    clearError,
    simpleLogin,
    dispatch
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
