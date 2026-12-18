import { createContext, useContext, useState } from 'react'
import { IS_DEV_MOCK_MODE } from '../utils/constants'
import { MOCK_NOTIFICATIONS } from '../mock'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_NOTIFICATIONS : []
  )
  const [toasts, setToasts] = useState([])

  function pushToast({ title, message, variant = 'info' }) {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, title, message, variant }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4500)
  }

  function dismissToast(id) {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  function addNotification({
    target_roles = [],
    type = 'UPDATE',
    title,
    message,
    sender_name = 'ReliefLink System',
    sender_role = 'SYSTEM',
    related_request_id = null,
    related_report_code = null,
    link = null,
  }) {
    setNotifications((prev) => [
      {
        id: prev.length + 1,
        target_roles,
        type,
        title,
        message,
        sender_name,
        sender_role,
        related_request_id,
        related_report_code,
        created_at: new Date().toISOString(),
        read: false,
        link: link || (related_request_id ? `/requests/${related_request_id}` : null),
      },
      ...prev,
    ])
  }

  function markAsRead(id) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }

  function markAllAsRead(role) {
    setNotifications((prev) =>
      prev.map((n) =>
        !role || n.target_roles.includes(role) || n.target_roles.includes('ALL')
          ? { ...n, read: true }
          : n
      )
    )
  }

  function getForRole(role) {
    if (!role) return []
    return notifications.filter(
      (n) => n.target_roles.includes(role) || n.target_roles.includes('ALL')
    )
  }

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        toasts,
        pushToast,
        dismissToast,
        addNotification,
        markAsRead,
        markAllAsRead,
        getForRole,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider')
  return ctx
}
