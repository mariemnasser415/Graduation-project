import { useEffect, useRef, useState } from 'react'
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

function LanguagePicker({ language, setLanguage, label }) {
  const [open, setOpen] = useState(false)
  const pickerRef = useRef(null)
  const options = [
    { value: 'ar', label: 'العربية' },
    { value: 'en', label: 'English' },
  ]

  useEffect(() => {
    if (!open) return undefined

    function closeOnOutsideClick(event) {
      if (!pickerRef.current?.contains(event.target)) setOpen(false)
    }

    function closeOnEscape(event) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div className="language-picker" ref={pickerRef}>
      <button
        type="button"
        className="language-picker-trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        <span>{options.find((option) => option.value === language)?.label}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m7 10 5 5 5-5" />
        </svg>
      </button>

      {open && (
        <div className="language-picker-options" role="listbox" aria-label={label}>
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={language === option.value}
              className={`language-option${language === option.value ? ' is-selected' : ''}`}
              onClick={() => {
                setLanguage(option.value)
                setOpen(false)
              }}
            >
              <span>{option.label}</span>
              {language === option.value && <span className="language-option-check" aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function SettingPage() {
  const navigate = useNavigate()
  const { language, setLanguage, theme, setTheme, t } = useLanguage()

  const settingsLinks = [
    { label: t('editProfile'), to: '/profile/edit' },
    { label: t('changePassword'), to: '/forgot-password' },
    { label: t('createContract'), to: '/contract-type' },
    { label: t('notifications'), to: '/notifications' },
    { label: t('assistant'), to: '/chat' },
  ]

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
            <span>{t('language')}</span>
            <LanguagePicker language={language} setLanguage={setLanguage} label={t('language')} />
          </div>

          <div className="settings-row">
            <span>{t('darkMode')}</span>
            <button
              type="button"
              role="switch"
              className="theme-switch"
              aria-checked={theme === 'dark'}
              aria-label={t('darkMode')}
              onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
            >
              <span className="theme-switch-thumb" />
            </button>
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
