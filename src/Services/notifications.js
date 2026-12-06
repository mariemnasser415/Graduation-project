const STORAGE_KEY = 'activityNotifications'

export function getNotifications() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export function getUnreadNotificationCount() {
  return getNotifications().filter((notification) => notification.read === false).length
}

export function markNotificationsRead() {
  const notifications = getNotifications()
  const hasUnread = notifications.some((notification) => notification.read === false)
  if (!hasUnread) return

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(notifications.map((notification) => ({ ...notification, read: true }))),
  )
  window.dispatchEvent(new Event('notifications-updated'))
}

export function addNotification(message) {
  const notifications = getNotifications()

  const newNotification = {
    id: `${Date.now()}-${Math.random()}`,
    message,
    date: new Date().toISOString(),
    read: false,
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([newNotification, ...notifications]),
  )

  window.dispatchEvent(new Event('notifications-updated'))
  window.dispatchEvent(new CustomEvent('toast-notification', { detail: newNotification }))
}
