import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '../hooks/useAuth'
import notificationService from '../services/notificationService'

const NotificationContext = createContext()

const POLL_INTERVAL = 15000 // 15 seconds

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const prevUnreadRef = useRef(0)
  const intervalRef = useRef(null)

  const fetchUnreadCount = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const data = await notificationService.getUnreadCount()
      const newCount = data?.count ?? 0
      if (newCount > prevUnreadRef.current && prevUnreadRef.current > 0) {
      }
      prevUnreadRef.current = newCount
      setUnreadCount(newCount)
    } catch (err) {
      console.error('Failed to fetch unread count:', err)
    }
  }, [isAuthenticated])

  const fetchNotifications = useCallback(async (options = {}) => {
    if (!isAuthenticated) return
    setLoading(true)
    setError(null)
    try {
      const data = await notificationService.getNotifications(options)
      setNotifications(data?.notifications || [])
      if (data?.unreadCount !== undefined) {
        setUnreadCount(data.unreadCount)
        prevUnreadRef.current = data.unreadCount
      }
    } catch (err) {
      setError(err.message)
      console.error('Failed to fetch notifications:', err)
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  const markAsRead = useCallback(async (id) => {
    try {
      const data = await notificationService.markAsRead(id)
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, is_read: true, read_at: new Date().toISOString() } : n)
      )
      if (data?.unreadCount !== undefined) {
        setUnreadCount(data.unreadCount)
        prevUnreadRef.current = data.unreadCount
      } else {
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
    } catch (err) {
      console.error('Failed to mark as read:', err)
    }
  }, [])

  const markAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead()
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true, read_at: new Date().toISOString() })))
      setUnreadCount(0)
      prevUnreadRef.current = 0
    } catch (err) {
      console.error('Failed to mark all as read:', err)
    }
  }, [])

  const deleteNotification = useCallback(async (id) => {
    try {
      await notificationService.deleteNotification(id)
      setNotifications(prev => prev.filter(n => n.id !== id))
      fetchUnreadCount()
    } catch (err) {
      console.error('Failed to delete notification:', err)
    }
  }, [fetchUnreadCount])

  const clearRead = useCallback(async () => {
    try {
      await notificationService.deleteReadNotifications()
      setNotifications(prev => prev.filter(n => !n.is_read))
    } catch (err) {
      console.error('Failed to clear read notifications:', err)
    }
  }, [])

  // Polling for unread count
  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([])
      setUnreadCount(0)
      return
    }

    fetchUnreadCount()
    intervalRef.current = setInterval(fetchUnreadCount, POLL_INTERVAL)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isAuthenticated, fetchUnreadCount])

  const value = {
    notifications,
    unreadCount,
    loading,
    error,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearRead
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}

export default NotificationContext
