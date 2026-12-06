import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { authService } from '../Services/authservice'
import { addNotification } from '../Services/notifications'
import { validatePassword, validateConfirm } from '../Services/validators'
import { useLanguage } from '../LanguageContext'
import AuthBrand from '../components/AuthBrand'
import PasswordInput from '../components/PasswordInput'
import './Common.css'
import './ResetPasswordPage.css'

function ResetPasswordPage() {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const en = language === 'en'
  const { state } = useLocation()
  const email = state?.email
  const code = state?.code

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  if (!email || !code) {
    return <Navigate to="/forgot-password" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const newErrors = {
      password: validatePassword(password, language),
      confirm: validateConfirm(password, confirm, language),
    }
    setErrors(newErrors)

    if (newErrors.password || newErrors.confirm) return

    setLoading(true)
    setError('')

    try {
      await authService.resetPassword({ email, code, password })

      addNotification(en ? 'Password changed successfully.' : 'تم تغيير كلمة السر بنجاح.')
      setDone(true)
      setTimeout(() => navigate('/login', { replace: true }), 1500)
    } catch (err) {
      setError(err.message || (en ? 'Could not change the password. Please try again.' : 'تعذر تغيير كلمة السر. حاولي مرة أخرى.'))
      setLoading(false)
    }
  }

  return (
    <div className="app-page reset-screen" dir={en ? 'ltr' : 'rtl'}>
      <form className="app-container" onSubmit={handleSubmit} noValidate>
        <AuthBrand />
        <div className="app-header">
          <button
            type="button"
            className="back-btn"
            onClick={() => navigate(-1)}
            aria-label={en ? 'Back' : 'رجوع'}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
          <h1 className="app-title">{en ? 'New password' : 'كلمة مرور جديدة'}</h1>
        </div>

        <p className="app-subtitle">{en ? 'Enter a new password for your account.' : 'اكتب كلمة السر الجديدة لحسابك.'}</p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {done && (
          <div className="alert alert-success" role="status">
            {en ? 'Password changed. Redirecting to sign in...' : 'تم تغيير كلمة السر بنجاح، جاري تحويلك لتسجيل الدخول...'}
          </div>
        )}

        <div className={`field${errors.password ? ' has-error' : ''}`}>
          <label htmlFor="password">{en ? 'New password' : 'كلمة السر الجديدة'}</label>
          <PasswordInput
            id="password"
            className="input"
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setErrors({})
            }}
            disabled={loading}
            showStrength
          />
          {errors.password && (
            <p className="field-error">{errors.password}</p>
          )}
        </div>

        <div className={`field${errors.confirm ? ' has-error' : ''}`}>
          <label htmlFor="confirm">{en ? 'Confirm password' : 'تأكيد كلمة السر'}</label>
          <PasswordInput
            id="confirm"
            className="input"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value)
              setErrors({})
            }}
            disabled={loading}
          />
          {confirm && !errors.confirm && (
            <p className={`password-match ${password === confirm ? 'is-match' : 'is-mismatch'}`} aria-live="polite">
              {password === confirm
                ? (en ? '✓ Passwords match' : '✓ كلمتا السر متطابقتان')
                : (en ? 'Passwords do not match yet' : 'كلمتا السر غير متطابقتين بعد')}
            </p>
          )}
          {errors.confirm && (
            <p className="field-error">{errors.confirm}</p>
          )}
        </div>

        <button
          type="submit"
          className={`btn btn-primary reset-submit${loading ? ' is-loading' : ''}`}
          disabled={loading}
        >
          {loading ? (en ? 'Saving...' : 'جاري الحفظ...') : (en ? 'Save password' : 'حفظ كلمة السر')}
        </button>
      </form>
    </div>
  )
}

export default ResetPasswordPage
