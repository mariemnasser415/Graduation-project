import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { authService } from '../Services/authservice'
import { useLanguage } from '../LanguageContext'
import { validateEmail, validateFullName, validatePassword } from '../Services/validators'
import { readAdminActivity, readAdminSettings, recordAdminActivity, saveAdminSettings } from '../Services/adminSettings'
import './AdminPage.css'

const activityData = [
  { id: 'LL-2084', customer: 'مستخدم 2084', type: 'إيجار سكني', date: 'منذ 8 دقائق', dateEn: '8 minutes ago', risk: 18, status: 'مكتمل' },
  { id: 'LL-2083', customer: 'مستخدم 2083', type: 'عقد عمل', date: 'منذ 24 دقيقة', dateEn: '24 minutes ago', risk: 72, status: 'مراجعة مطلوبة' },
  { id: 'LL-2082', customer: 'مستخدم 2082', type: 'تقديم خدمات', date: 'منذ ساعة', dateEn: '1 hour ago', risk: 34, status: 'مكتمل' },
  { id: 'LL-2081', customer: 'مستخدم 2081', type: 'إيجار تجاري', date: 'منذ ساعتين', dateEn: '2 hours ago', risk: 56, status: 'مكتمل' },
]

const weekBars = [38, 55, 46, 78, 61, 92, 70]
const weekDays = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج']

function hasAdminRole() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    return Boolean(user && (user.role === 'admin' || user.isAdmin === true))
  } catch {
    return false
  }
}

function readAdminUsers() {
  try {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const storedAdmins = Array.isArray(users) ? users.filter((user) => user.role === 'admin') : []
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null')
    if (currentUser?.role === 'admin' && !storedAdmins.some((user) => user.identifier === currentUser.identifier)) {
      storedAdmins.unshift(currentUser)
    }
    return storedAdmins
  } catch {
    return []
  }
}

export function AdminRoute() {
  const expiresAt = Number(localStorage.getItem('adminSessionExpiresAt'))
  if (hasAdminRole() && expiresAt && expiresAt <= Date.now()) {
    authService.logout()
    return <Navigate to="/login" replace />
  }
  const hasSession = Boolean(localStorage.getItem('token') && localStorage.getItem('user'))
  if (!hasSession) return <Navigate to="/login" replace />
  if (!hasAdminRole()) return <Navigate to="/dashboard" replace />
  return <AdminPage />
}

function AdminIcon({ name }) {
  const paths = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1Zm13-11a3 3 0 1 0-1-5m2 10a5 5 0 0 1 4 5"/></>,
    contracts: <><path d="M6 3h8l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v6h5M8 13h8m-8 4h8"/></>,
    chart: <><path d="M4 20V10m5 10V4m6 16v-7m5 7V7"/><path d="M2 20h20"/></>,
    alert: <><path d="M12 3 2.8 19a1.3 1.3 0 0 0 1.1 2h16.2a1.3 1.3 0 0 0 1.1-2L12 3Z"/><path d="M12 9v5m0 3h.01"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19 13.5 1 .8-1.8 3.1-1.2-.5a7 7 0 0 1-2 .9l-.2 1.3h-3.6L11 17.8a7 7 0 0 1-2-.9l-1.2.5L6 14.3l1-.8a7 7 0 0 1 0-2.2l-1-.8 1.8-3.1 1.2.5a7 7 0 0 1 2-.9l.2-1.3h3.6l.2 1.3a7 7 0 0 1 2 .9l1.2-.5 1.8 3.1-1 .8a7 7 0 0 1 0 2.2Z"/></>,
  }

  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>
}

function AdminPage() {
  const { language, theme, setTheme } = useLanguage()
  const location = useLocation()
  const en = language === 'en'
  const section = location.pathname.split('/')[2] || 'overview'
  const todayLabel = new Intl.DateTimeFormat(en ? 'en-US' : 'ar-EG', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date())
  const [search, setSearch] = useState('')
  const [admins, setAdmins] = useState(readAdminUsers)
  const [showAdminForm, setShowAdminForm] = useState(false)
  const [adminForm, setAdminForm] = useState({ fullName: '', identifier: '', password: '' })
  const [adminFormError, setAdminFormError] = useState('')
  const [adminFormSuccess, setAdminFormSuccess] = useState('')
  const [savingAdmin, setSavingAdmin] = useState(false)
  const [adminSettings, setAdminSettings] = useState(readAdminSettings)
  const [adminActivity, setAdminActivity] = useState(readAdminActivity)
  const [settingsFeedback, setSettingsFeedback] = useState('')
  const [sessionExpiresAt, setSessionExpiresAt] = useState(() => Number(localStorage.getItem('adminSessionExpiresAt')) || 0)
  const currentAdmin = JSON.parse(localStorage.getItem('user') || '{}')
  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return activityData
    return activityData.filter((row) => `${row.id} ${row.customer} ${row.type}`.toLowerCase().includes(query))
  }, [search])
  const highRiskCount = activityData.filter((row) => row.risk >= adminSettings.riskThreshold).length

  useEffect(() => {
    if (!sessionExpiresAt) return undefined
    const remaining = sessionExpiresAt - Date.now()
    if (remaining <= 0) {
      authService.logout()
      window.location.assign('/login')
      return undefined
    }
    const timer = window.setTimeout(() => {
      authService.logout()
      window.location.assign('/login')
    }, remaining)
    return () => window.clearTimeout(timer)
  }, [sessionExpiresAt])

  const handleSaveSettings = (event) => {
    event.preventDefault()
    const saved = saveAdminSettings(adminSettings)
    setAdminSettings(saved)
    const nextExpiry = Date.now() + saved.sessionHours * 60 * 60 * 1000
    localStorage.setItem('adminSessionExpiresAt', String(nextExpiry))
    setSessionExpiresAt(nextExpiry)
    recordAdminActivity('تم تحديث إعدادات لوحة الأدمن.', 'Admin console settings were updated.')
    setAdminActivity(readAdminActivity())
    setSettingsFeedback(en ? 'Settings saved successfully.' : 'تم حفظ الإعدادات بنجاح.')
  }

  const handleAddAdmin = async (event) => {
    event.preventDefault()
    const validationError =
      validateFullName(adminForm.fullName, language)
      || validateEmail(adminForm.identifier, { required: true, language })
      || validatePassword(adminForm.password, language)

    if (validationError) {
      setAdminFormError(validationError)
      setAdminFormSuccess('')
      return
    }

    setSavingAdmin(true)
    setAdminFormError('')
    setAdminFormSuccess('')
    try {
      const result = await authService.createAdmin({ ...adminForm, language })
      setAdmins(readAdminUsers())
      setAdminActivity(readAdminActivity())
      setAdminForm({ fullName: '', identifier: '', password: '' })
      setShowAdminForm(false)
      setAdminFormSuccess(
        en ? result.user.fullName + ' was added as an admin.' : 'تمت إضافة ' + result.user.fullName + ' كأدمن.',
      )
    } catch (error) {
      setAdminFormError(error.message || (en ? 'Could not add admin.' : 'تعذر إضافة الأدمن.'))
    } finally {
      setSavingAdmin(false)
    }
  }

  const navItems = [
    { id: 'overview', label: en ? 'Overview' : 'نظرة عامة', to: '/admin', icon: 'overview' },
    { id: 'users', label: en ? 'Administrators' : 'المديرون', to: '/admin/users', icon: 'users' },
    { id: 'contracts', label: en ? 'Contracts' : 'العقود', to: '/admin/contracts', icon: 'contracts' },
    { id: 'analytics', label: en ? 'Analytics' : 'التحليلات', to: '/admin/analytics', icon: 'chart' },
    { id: 'alerts', label: en ? 'Risk alerts' : 'تنبيهات المخاطر', to: '/admin/alerts', icon: 'alert' },
    { id: 'settings', label: en ? 'Settings' : 'الإعدادات', to: '/admin/settings', icon: 'settings' },
  ]

  const stats = [
    { label: en ? 'Registered users' : 'المستخدمون المسجلون', value: '1,284', note: en ? '+8.2% this month' : '+8.2% هذا الشهر', icon: 'users', tone: 'blue' },
    { label: en ? 'Contracts analyzed' : 'العقود المحللة', value: '3,642', note: en ? 'Across all contract types' : 'في كل أنواع العقود', icon: 'contracts', tone: 'gold' },
    { label: en ? 'High risk flagged' : 'عقود عالية الخطورة', value: '186', note: en ? 'Needs follow-up' : 'تحتاج إلى متابعة', icon: 'alert', tone: 'red' },
    { label: en ? 'Average risk score' : 'متوسط درجة الخطورة', value: '34/100', note: en ? 'Lower is safer' : 'الأقل أكثر أمانًا', icon: 'chart', tone: 'green' },
  ]

  const onLogout = () => {
    authService.logout()
    window.location.assign('/login')
  }

  return (
    <div className="admin-shell" dir={en ? 'ltr' : 'rtl'}>
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/admin" aria-label="LegalLens Admin">
          <img src="/legallens-logo.png" alt="LegalLens" />
          <span>{en ? 'ADMIN CONSOLE' : 'لوحة الإدارة'}</span>
        </Link>

        <div className="admin-sidebar-label">{en ? 'WORKSPACE' : 'مساحة العمل'}</div>
        <nav className="admin-nav" aria-label={en ? 'Admin navigation' : 'قائمة الإدارة'}>
          {navItems.map((item) => (
            <Link
              key={item.id}
              to={item.to}
              className={`admin-nav-link${section === item.id ? ' is-active' : ''}`}
            >
              <AdminIcon name={item.icon} />
              <span>{item.label}</span>
              {item.id === 'alerts' && adminSettings.alertsEnabled && highRiskCount > 0 && <i className="admin-nav-count">{highRiskCount}</i>}
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-account-avatar">{String(currentAdmin.fullName || 'A').trim().slice(0, 1)}</div>
          <div className="admin-account-copy">
            <strong>{currentAdmin.fullName || (en ? 'Administrator' : 'مدير النظام')}</strong>
            <span>{en ? 'Full access' : 'صلاحية إدارية'}</span>
          </div>
          <button type="button" className="admin-logout" onClick={onLogout} aria-label={en ? 'Sign out' : 'تسجيل الخروج'}>↪</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <label className="admin-search">
            <AdminIcon name="overview" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={en ? 'Search dashboard...' : 'ابحث في لوحة التحكم...'} />
            <kbd>Ctrl K</kbd>
          </label>
          <span className="admin-demo-badge">{en ? 'Demo data' : 'بيانات تجريبية'}</span>
          <button
            type="button"
            className="admin-theme-toggle"
            onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? (en ? 'Switch to light mode' : 'التبديل للوضع الفاتح') : (en ? 'Switch to dark mode' : 'التبديل للوضع الداكن')}
            title={theme === 'dark' ? (en ? 'Light mode' : 'الوضع الفاتح') : (en ? 'Dark mode' : 'الوضع الداكن')}
          >
            <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
            {theme === 'dark' ? (en ? 'Light mode' : 'الوضع الفاتح') : (en ? 'Dark mode' : 'الوضع الداكن')}
          </button>
          <Link className="admin-view-site" to="/dashboard">{en ? 'Back to platform' : 'العودة للمنصة'} <span aria-hidden="true">↗</span></Link>
        </header>

        <div className="admin-content">
          {section !== 'overview' && (
            <header className="admin-page-heading">
              <p className="admin-eyebrow">{en ? 'LEGAL LENS ADMIN' : 'إدارة LegalLens'}</p>
              <h1>{navItems.find((item) => item.id === section)?.label || (en ? 'Admin page' : 'صفحة الإدارة')}</h1>
            </header>
          )}

          {section === 'overview' && <>
          <section className="admin-welcome">
            <div>
              <p className="admin-eyebrow">{en ? todayLabel.toUpperCase() : todayLabel}</p>
              <h1>{en ? `Welcome, ${currentAdmin.fullName || 'Admin'}` : `مرحبًا بك، ${currentAdmin.fullName || 'مدير النظام'}`}</h1>
              <p>{en ? 'A clear overview of platform activity, contracts, and risk.' : 'نظرة واضحة على نشاط المنصة والعقود ومستويات الخطورة.'}</p>
            </div>
            <Link to="/admin/contracts" className="admin-primary-button">
              {en ? 'Review contracts' : 'مراجعة العقود'} <span aria-hidden="true">↘</span>
            </Link>
          </section>

          <section className="admin-stats" aria-label={en ? 'Platform summary' : 'ملخص المنصة'}>
            {stats.map((stat) => (
              <article className="admin-stat-card" key={stat.label}>
                <div className={`admin-stat-icon ${stat.tone}`}><AdminIcon name={stat.icon} /></div>
                <div className="admin-stat-copy">
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                  <small>{stat.note}</small>
                </div>
                <span className="admin-stat-arrow" aria-hidden="true">↗</span>
              </article>
            ))}
          </section>
          </>}

          {section === 'users' && <section className="admin-panel admin-admins-panel" id="admin-users">
            <div className="admin-panel-heading admin-admins-heading">
              <div>
                <h2>{en ? 'Administrator accounts' : 'حسابات الأدمن'}</h2>
                <p>{en ? 'Manage people who can access the admin console.' : 'إدارة الحسابات التي يمكنها الوصول إلى لوحة الأدمن.'}</p>
              </div>
              <button
                type="button"
                className="admin-add-toggle"
                onClick={() => {
                  setShowAdminForm((isOpen) => !isOpen)
                  setAdminFormError('')
                  setAdminFormSuccess('')
                }}
              >
                <span aria-hidden="true">{showAdminForm ? '−' : '+'}</span>
                {showAdminForm ? (en ? 'Cancel' : 'إلغاء') : (en ? 'Add admin' : 'إضافة أدمن')}
              </button>
            </div>

            {adminFormSuccess && <p className="admin-form-message success" role="status">{adminFormSuccess}</p>}

            {showAdminForm && (
              <form className="admin-create-form" onSubmit={handleAddAdmin}>
                <label>
                  <span>{en ? 'Full name' : 'الاسم الكامل'}</span>
                  <input
                    type="text"
                    autoComplete="name"
                    required
                    value={adminForm.fullName}
                    onChange={(event) => setAdminForm({ ...adminForm, fullName: event.target.value })}
                  />
                </label>
                <label>
                  <span>{en ? 'Email address' : 'البريد الإلكتروني'}</span>
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={adminForm.identifier}
                    onChange={(event) => setAdminForm({ ...adminForm, identifier: event.target.value })}
                  />
                </label>
                <label>
                  <span>{en ? 'Temporary password' : 'كلمة السر المؤقتة'}</span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={adminForm.password}
                    onChange={(event) => setAdminForm({ ...adminForm, password: event.target.value })}
                  />
                </label>
                <div className="admin-create-actions">
                  <button className="admin-add-submit" type="submit" disabled={savingAdmin}>
                    {savingAdmin ? (en ? 'Creating...' : 'جارٍ الإنشاء...') : (en ? 'Create admin account' : 'إنشاء حساب الأدمن')}
                  </button>
                </div>
                {adminFormError && <p className="admin-form-message error" role="alert">{adminFormError}</p>}
              </form>
            )}

            <div className="admin-admin-list">
              {admins.map((admin) => (
                <div className="admin-admin-row" key={admin.identifier || admin.email}>
                  <span className="admin-admin-avatar">{String(admin.fullName || 'A').trim().slice(0, 1)}</span>
                  <span className="admin-admin-name"><strong>{admin.fullName}</strong><small>{admin.email || admin.identifier}</small></span>
                  <span className="admin-role-badge">{en ? 'Administrator' : 'أدمن'}</span>
                </div>
              ))}
            </div>
          </section>}

          {section === 'analytics' && <section className="admin-insights admin-single-insight" id="analytics">
            <article className="admin-panel admin-weekly-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>{en ? 'Analysis activity' : 'نشاط تحليل العقود'}</h2>
                  <p>{en ? 'Contracts reviewed this week' : 'العقود التي تمت مراجعتها هذا الأسبوع'}</p>
                </div>
                <span className="admin-period-chip">{en ? 'Last 7 days' : 'آخر ٧ أيام'}⌄</span>
              </div>
              <div className="admin-chart-total"><strong>486</strong><span>{en ? 'analyses' : 'تحليلًا'}</span><small>+12.6%</small></div>
              <div className="admin-bars" role="img" aria-label={en ? 'Weekly analysis chart' : 'مخطط التحليلات الأسبوعية'}>
                {weekBars.map((height, index) => (
                  <div className="admin-bar-column" key={weekDays[index]}>
                    <span className={index === 5 ? 'is-highlighted' : ''} style={{ height: `${height}%` }} />
                    <small>{en ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'][index] : weekDays[index]}</small>
                  </div>
                ))}
              </div>
            </article>

          </section>}

          {section === 'alerts' && <section className="admin-insights admin-single-insight">
            <article className="admin-panel admin-risk-panel" id="alerts">
              <div className="admin-panel-heading">
                <div>
                  <h2>{en ? 'Risk distribution' : 'توزيع مستويات الخطورة'}</h2>
                  <p>{en ? 'By analyzed contracts' : 'حسب العقود التي تم تحليلها'}</p>
                </div>
                <AdminIcon name="chart" />
              </div>
              <div className="admin-risk-content">
                <div className="admin-donut"><div><strong>34%</strong><span>{en ? 'Average' : 'المتوسط'}</span></div></div>
                <div className="admin-risk-legend">
                  <span><i className="low" />{en ? 'Low risk' : 'منخفضة'}<strong>62%</strong></span>
                  <span><i className="medium" />{en ? 'Medium risk' : 'متوسطة'}<strong>27%</strong></span>
                  <span><i className="high" />{en ? 'High risk' : 'مرتفعة'}<strong>11%</strong></span>
                </div>
              </div>
            </article>
          </section>}

          {section === 'contracts' && <section className="admin-panel admin-activity-panel" id="contracts">
            <div className="admin-panel-heading">
              <div>
                <h2>{en ? 'Recent contract reviews' : 'أحدث مراجعات العقود'}</h2>
                <p>{en ? 'Latest activity from the platform' : 'آخر الأنشطة على المنصة'}</p>
              </div>
              <Link to="/history" className="admin-text-link">{en ? 'View all' : 'عرض الكل'} <span aria-hidden="true">←</span></Link>
            </div>
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{en ? 'Reference' : 'المرجع'}</th>
                    <th>{en ? 'User' : 'المستخدم'}</th>
                    <th>{en ? 'Contract type' : 'نوع العقد'}</th>
                    <th>{en ? 'Risk score' : 'درجة الخطورة'}</th>
                    <th>{en ? 'Status' : 'الحالة'}</th>
                    <th>{en ? 'Date' : 'التاريخ'}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="admin-reference">#{row.id}</td>
                      <td>{en ? `User ${row.id.slice(-4)}` : row.customer}</td>
                      <td>{en ? ({ 'إيجار سكني': 'Residential lease', 'عقد عمل': 'Employment', 'تقديم خدمات': 'Services', 'إيجار تجاري': 'Commercial lease' }[row.type]) : row.type}</td>
                      <td><span className={`admin-risk-score ${row.risk >= adminSettings.riskThreshold ? 'high' : row.risk >= adminSettings.riskThreshold * .6 ? 'medium' : 'low'}`}>{row.risk}/100</span></td>
                      <td><span className={`admin-status ${adminSettings.alertsEnabled && row.risk >= adminSettings.riskThreshold ? 'review' : row.status === 'مكتمل' ? 'complete' : 'review'}`}><i />{en ? (adminSettings.alertsEnabled && row.risk >= adminSettings.riskThreshold ? 'High risk alert' : row.status === 'مكتمل' ? 'Completed' : 'Review needed') : (adminSettings.alertsEnabled && row.risk >= adminSettings.riskThreshold ? 'تنبيه خطورة' : row.status)}</span></td>
                      <td className="admin-date">{en ? row.dateEn : row.date}</td>
                    </tr>
                  ))}
                  {rows.length === 0 && <tr><td colSpan="6" className="admin-no-results">{en ? 'No matching contracts.' : 'لا توجد عقود مطابقة للبحث.'}</td></tr>}
                </tbody>
              </table>
            </div>
          </section>}

          {section === 'settings' && <>
            <form className="admin-panel admin-settings-panel" onSubmit={handleSaveSettings}>
              <div className="admin-panel-heading">
                <div>
                  <h2>{en ? 'Admin console settings' : 'إعدادات لوحة الأدمن'}</h2>
                  <p>{en ? 'Control risk alerts and access for this workspace.' : 'تحكمي في تنبيهات الخطورة ومدة الدخول للوحة.'}</p>
                </div>
                <AdminIcon name="settings" />
              </div>

              <div className="admin-settings-grid">
                <section className="admin-setting-card">
                  <label htmlFor="risk-threshold">
                    <strong>{en ? 'High-risk threshold' : 'حدّ الخطورة العالية'}</strong>
                    <small>{en ? 'Contracts at or above this score will be marked high risk.' : 'العقود التي تصل لهذه الدرجة أو تتجاوزها ستظهر عالية الخطورة.'}</small>
                  </label>
                  <div className="admin-threshold-control">
                    <input id="risk-threshold" type="range" min="20" max="90" step="5" value={adminSettings.riskThreshold} onChange={(event) => setAdminSettings({ ...adminSettings, riskThreshold: Number(event.target.value) })} />
                    <output htmlFor="risk-threshold">{adminSettings.riskThreshold}/100</output>
                  </div>
                </section>

                <section className="admin-setting-card admin-setting-switch-card">
                  <span>
                    <strong>{en ? 'Risk notifications' : 'تنبيهات الخطورة'}</strong>
                    <small>{en ? 'Show an alert badge when a contract reaches the threshold.' : 'إظهار تنبيه عند وصول العقد لحدّ الخطورة المحدد.'}</small>
                  </span>
                  <label className="admin-toggle">
                    <input type="checkbox" role="switch" checked={adminSettings.alertsEnabled} onChange={(event) => setAdminSettings({ ...adminSettings, alertsEnabled: event.target.checked })} />
                    <span />
                  </label>
                </section>

                <section className="admin-setting-card">
                  <label htmlFor="admin-session-hours">
                    <strong>{en ? 'Admin session duration' : 'مدة جلسة الأدمن'}</strong>
                    <small>{en ? 'Admins will be signed out after this period.' : 'سيتم تسجيل خروج الأدمن تلقائيًا بعد هذه المدة.'}</small>
                  </label>
                  <select id="admin-session-hours" value={adminSettings.sessionHours} onChange={(event) => setAdminSettings({ ...adminSettings, sessionHours: Number(event.target.value) })}>
                    <option value="1">{en ? '1 hour' : 'ساعة واحدة'}</option>
                    <option value="8">{en ? '8 hours' : '8 ساعات'}</option>
                    <option value="24">{en ? '24 hours' : '24 ساعة'}</option>
                  </select>
                </section>

                <section className="admin-setting-card">
                  <span>
                    <strong>{en ? 'Password and appearance' : 'كلمة السر والمظهر'}</strong>
                    <small>{en ? 'Update your password, language, or theme.' : 'تغيير كلمة السر أو اللغة أو الثيم.'}</small>
                  </span>
                  <div className="admin-setting-links">
                    <Link to="/forgot-password">{en ? 'Change password' : 'تغيير كلمة السر'}</Link>
                    <Link to="/setting">{en ? 'Appearance settings' : 'إعدادات المظهر'}</Link>
                  </div>
                </section>
              </div>

              <div className="admin-settings-actions">
                {settingsFeedback && <span role="status" className="admin-form-message success">{settingsFeedback}</span>}
                <button type="submit" className="admin-add-submit">{en ? 'Save changes' : 'حفظ التغييرات'}</button>
              </div>
            </form>

            <section className="admin-panel admin-audit-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>{en ? 'Admin activity log' : 'سجل نشاط الأدمن'}</h2>
                  <p>{en ? 'Recent sign-ins and administrative changes on this browser.' : 'آخر عمليات الدخول والتغييرات الإدارية على هذا المتصفح.'}</p>
                </div>
                <AdminIcon name="contracts" />
              </div>
              <div className="admin-audit-list">
                {adminActivity.length > 0 ? adminActivity.map((item) => (
                  <div className="admin-audit-row" key={item.id}>
                    <span className="admin-audit-dot" />
                    <span>{en ? item.actionEn : item.actionAr}</span>
                    <time dateTime={item.createdAt}>{new Intl.DateTimeFormat(en ? 'en-US' : 'ar-EG', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(item.createdAt))}</time>
                  </div>
                )) : <p className="admin-empty-audit">{en ? 'No admin activity has been recorded yet.' : 'لا توجد أنشطة إدارية مسجلة حتى الآن.'}</p>}
              </div>
            </section>
          </>}

          <p className="admin-demo-note">{en ? 'Prototype admin console. Connect an admin API to show live platform data.' : 'لوحة أدمن أولية ببيانات توضيحية. يلزم ربط واجهة أدمن لعرض بيانات المنصة الفعلية.'}</p>
        </div>
      </main>
    </div>
  )
}

export default AdminPage
