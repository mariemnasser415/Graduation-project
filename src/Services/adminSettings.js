export const ADMIN_SETTINGS_KEY = 'legallens_admin_settings'
export const ADMIN_ACTIVITY_KEY = 'legallens_admin_activity'

export const DEFAULT_ADMIN_SETTINGS = {
  riskThreshold: 60,
  alertsEnabled: true,
  sessionHours: 8,
}

export function readAdminSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(ADMIN_SETTINGS_KEY) || '{}')
    return {
      riskThreshold: Math.min(90, Math.max(20, Number(saved.riskThreshold) || DEFAULT_ADMIN_SETTINGS.riskThreshold)),
      alertsEnabled: saved.alertsEnabled !== false,
      sessionHours: [1, 8, 24].includes(Number(saved.sessionHours)) ? Number(saved.sessionHours) : DEFAULT_ADMIN_SETTINGS.sessionHours,
    }
  } catch {
    return { ...DEFAULT_ADMIN_SETTINGS }
  }
}

export function saveAdminSettings(settings) {
  const normalized = {
    riskThreshold: Math.min(90, Math.max(20, Number(settings.riskThreshold) || DEFAULT_ADMIN_SETTINGS.riskThreshold)),
    alertsEnabled: Boolean(settings.alertsEnabled),
    sessionHours: [1, 8, 24].includes(Number(settings.sessionHours)) ? Number(settings.sessionHours) : DEFAULT_ADMIN_SETTINGS.sessionHours,
  }
  localStorage.setItem(ADMIN_SETTINGS_KEY, JSON.stringify(normalized))
  return normalized
}

export function readAdminActivity() {
  try {
    const activity = JSON.parse(localStorage.getItem(ADMIN_ACTIVITY_KEY) || '[]')
    return Array.isArray(activity) ? activity.slice(0, 30) : []
  } catch {
    return []
  }
}

export function recordAdminActivity(actionAr, actionEn) {
  const activity = readAdminActivity()
  const item = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, actionAr, actionEn, createdAt: new Date().toISOString() }
  localStorage.setItem(ADMIN_ACTIVITY_KEY, JSON.stringify([item, ...activity].slice(0, 30)))
  return item
}
