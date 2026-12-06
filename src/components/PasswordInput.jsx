import { useState } from 'react'
import { useLanguage } from '../LanguageContext'
import './PasswordInput.css'

function getStrength(value) {
  if (!value) return 0
  return [
    value.length >= 8,
    /[a-z]/i.test(value),
    /[A-Z]/.test(value),
    /\d/.test(value),
    /[^\p{L}\d]/u.test(value),
  ].filter(Boolean).length
}

function PasswordInput({ showStrength = false, ...inputProps }) {
  const { language } = useLanguage()
  const en = language === 'en'
  const [visible, setVisible] = useState(false)
  const strength = getStrength(inputProps.value || '')
  const strengthLabel = strength <= 2
    ? (en ? 'Weak' : 'ضعيفة')
    : strength === 3
      ? (en ? 'Fair' : 'متوسطة')
      : strength === 4
        ? (en ? 'Good' : 'قوية')
        : (en ? 'Strong' : 'قوية جدًا')

  return (
    <div className="password-input-wrap">
      <input {...inputProps} type={visible ? 'text' : 'password'} dir="ltr" />
      <button
        className="password-visibility-toggle"
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? (en ? 'Hide password' : 'إخفاء كلمة السر') : (en ? 'Show password' : 'إظهار كلمة السر')}
        aria-pressed={visible}
      >
        {visible ? (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.3 9.5 6-.4.7-1.3 1.9-2.6 3M6.2 6.2C4.2 7.5 2.9 9.3 2.5 11c1 1.7 4.5 6 9.5 6 1 0 1.9-.2 2.7-.5"/></svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"/><circle cx="12" cy="12" r="3"/></svg>
        )}
      </button>

      {showStrength && inputProps.value && (
        <div className="password-strength" dir={en ? 'ltr' : 'rtl'} aria-live="polite">
          <div className="password-strength-track" aria-hidden="true">
            <span className={`password-strength-fill strength-${strength}`} style={{ width: `${strength * 20}%` }} />
          </div>
          <span className={`password-strength-label strength-text-${strength}`}>
            {en ? 'Strength:' : 'القوة:'} {strengthLabel}
          </span>
        </div>
      )}
    </div>
  )
}

export default PasswordInput
