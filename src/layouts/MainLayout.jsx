import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useLanguage } from '../LanguageContext'
import { getUnreadNotificationCount } from '../Services/notifications'
import './MainLayout.css'

const navigation = [
  { to: '/dashboard', key: 'home', icon: 'home', end: true },
  { to: '/admin', key: 'admin', icon: 'admin' },
  { to: '/history', key: 'contracts', icon: 'file' },
  { to: '/chat', key: 'assistant', icon: 'chat' },
  { to: '/profile', key: 'profile', icon: 'user' },
  { to: '/notifications', key: 'notifications', icon: 'bell' },
  { to: '/setting', key: 'settings', icon: 'settings' },
]

function NavigationIcon({ name }) {
  const shared = { width: 19, height: 19, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  const paths = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></>,
    file: <><path d="M6 3h8l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v6h5M8 13h8M8 17h8" /></>,
    chat: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.8 8.8 0 0 1-4-.9L4 20l1.2-3.2A7 7 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7Z" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" /><path d="M10 21h4" /></>,
    admin: <><path d="M12 3 4.5 6v5.5c0 4.8 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.7 7.5-9.5V6L12 3Z"/><path d="m9 12 2 2 4-4"/></>,
  }
  return <svg {...shared}>{paths[name]}</svg>
}

function getProfileInitials() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const name = String(user.fullName || user.name || '').trim()
    return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('')
  } catch {
    return ''
  }
}

function hasAdminRole() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    return Boolean(user && (user.role === 'admin' || user.isAdmin === true))
  } catch {
    return false
  }
}

function MainLayout() {
  const { t, language } = useLanguage()
  const en = language === 'en'
  const [newNotification, setNewNotification] = useState(false)
  const [unreadCount, setUnreadCount] = useState(getUnreadNotificationCount)
  const [profileInitials, setProfileInitials] = useState(getProfileInitials)
  const [isAdmin] = useState(hasAdminRole)
  const visibleNavigation = isAdmin ? navigation : navigation.filter((item) => item.key !== 'admin')

  useEffect(() => {
    let timeoutId
    const updateUnreadCount = () => setUnreadCount(getUnreadNotificationCount())
    const updateProfileInitials = () => setProfileInitials(getProfileInitials())
    const handleNewNotification = () => {
      updateUnreadCount()
      setNewNotification(true)
      window.clearTimeout(timeoutId)
      timeoutId = window.setTimeout(() => setNewNotification(false), 1800)
    }

    window.addEventListener('notifications-updated', updateUnreadCount)
    window.addEventListener('toast-notification', handleNewNotification)
    window.addEventListener('profile-updated', updateProfileInitials)
    return () => {
      window.removeEventListener('notifications-updated', updateUnreadCount)
      window.removeEventListener('toast-notification', handleNewNotification)
      window.removeEventListener('profile-updated', updateProfileInitials)
      window.clearTimeout(timeoutId)
    }
  }, [])

  return (
    <div className="layout">
      <aside className="sidebar">
        <Link
          to="/dashboard"
          className="sidebar-brand"
          aria-label="LegalLens AI"
        >
          <img src="/legallens-logo.png" alt="LegalLens" />
          <span className="sidebar-tagline">
            {en ? 'Clearer contracts. Smarter choices.' : 'عقود أوضح.. وقرارات أذكى'}
          </span>
        </Link>


        <nav className="sidebar-nav">
          {visibleNavigation.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.end}
              className={({ isActive }) => [
                isActive ? 'active' : '',
                item.icon === 'bell' && newNotification ? 'has-new-notification' : '',
              ].filter(Boolean).join(' ')}
              aria-label={item.icon === 'bell' && unreadCount > 0
                ? (en ? `${unreadCount} unread notifications` : `${unreadCount} إشعارات غير مقروءة`)
                : t(item.key)}
              title={t(item.key)}
            >
              {item.icon === 'user' && profileInitials
                ? <span className="sidebar-profile-avatar" aria-hidden="true">{profileInitials}</span>
                : <NavigationIcon name={item.icon} />}
              <span>{t(item.key)}</span>
              {item.icon === 'bell' && unreadCount > 0 && (
                <span className="sidebar-unread-count" aria-hidden="true">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="layout-content">
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout
