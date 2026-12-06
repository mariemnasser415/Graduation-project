import { useCallback, useEffect, useState } from 'react'
import { useLanguage } from '../LanguageContext'
import './ToastViewport.css'

function ToastItem({ notification, onDismiss }) {
  const { language } = useLanguage()
  const en = language === 'en'

  useEffect(() => {
    const timeoutId = window.setTimeout(() => onDismiss(notification.id), 4200)
    return () => window.clearTimeout(timeoutId)
  }, [notification.id, onDismiss])

  return (
    <div className="app-toast" role="status" aria-live="polite" dir="auto">
      <span className="app-toast-icon" aria-hidden="true">✓</span>
      <p>{notification.message}</p>
      <button
        type="button"
        className="app-toast-close"
        onClick={() => onDismiss(notification.id)}
        aria-label={en ? 'Dismiss notification' : 'إغلاق الإشعار'}
      >
        ×
      </button>
      <span className="app-toast-timer" aria-hidden="true" />
    </div>
  )
}

function ToastViewport() {
  const [notifications, setNotifications] = useState([])
  const { language } = useLanguage()
  const en = language === 'en'

  useEffect(() => {
    const handleToast = (event) => {
      if (!event.detail) return
      setNotifications((current) => [...current, event.detail].slice(-3))
    }

    window.addEventListener('toast-notification', handleToast)
    return () => window.removeEventListener('toast-notification', handleToast)
  }, [])

  const dismiss = useCallback((id) => {
    setNotifications((current) => current.filter((notification) => notification.id !== id))
  }, [])

  return (
    <div className="toast-viewport" dir={en ? 'ltr' : 'rtl'} aria-label={en ? 'Notifications' : 'الإشعارات'}>
      {notifications.map((notification) => (
        <ToastItem key={notification.id} notification={notification} onDismiss={dismiss} />
      ))}
    </div>
  )
}

export default ToastViewport
