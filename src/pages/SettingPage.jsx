import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../Services/authservice'
import { addNotification } from '../Services/notifications'
import { useLanguage } from '../LanguageContext'
import './Common.css'
import './SettingPage.css'

function Chevron() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}

function LinkRow({ label, to }) {
  return (
    <Link to={to} className="settings-row">
      <span>{label}</span>
      <Chevron />
    </Link>
  )
}

function SettingPage() {
  const navigate = useNavigate()
  const { language, setLanguage, t } = useLanguage()

  const settingsLinks = [
    { label: t('editProfile'), to: '/profile/edit' },
    { label: t('changePassword'), to: '/forgot-password' },
    { label: t('createContract'), to: '/contract-type' },
    { label: t('notifications'), to: '/notifications' },
    { label: t('assistant'), to: '/chat' },
  ]

  function handleLanguageChange(event) {
    setLanguage(event.target.value)
  }

  function handleLogout() {
    addNotification(
      language === 'en'
        ? 'You have been logged out successfully.'
        : 'تم تسجيل خروجك بنجاح.',
    )
    authService.logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-page" dir={language === 'en' ? 'ltr' : 'rtl'}>
      <div className="app-container">
        <h1 className="app-title">{t('settings')}</h1>

        <div className="card settings-card">
          {settingsLinks.map((link) => (
            <LinkRow key={link.to} {...link} />
          ))}

          <div className="settings-row">
            <label htmlFor="language-select">{t('language')}</label>

            <select
              id="language-select"
              className="settings-value"
              value={language}
              onChange={handleLanguageChange}
              aria-label={t('language')}
            >
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          {t('logout')}
        </button>
      </div>
    </div>
  )
}

export default SettingPage
