import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../Services/authservice'
import { addNotification } from '../Services/notifications'
import { validateEmail } from '../Services/validators'
import { useLanguage } from '../LanguageContext'
import AuthBrand from '../components/AuthBrand'
import './Common.css'
import './ForgotPassword.css'

function ForgotPassword() {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const en = language === 'en'
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    const trimmedEmail = email.trim()

    const emailError = validateEmail(trimmedEmail, { required: true, language })
    if (emailError) {
      setError(emailError)
      return
    }

    setLoading(true)
    setError('')

    try {
      await authService.forgotPassword({ email: trimmedEmail })
    } catch {
      // مؤقتًا: لو الـ Backend مش شغال نكمّل لصفحة الرمز عادي
    } finally {
      setLoading(false)
    }

    addNotification(en ? 'Password reset started.' : 'بدأتِ خطوات إعادة تعيين كلمة السر.')
    navigate('/verify-code', { state: { email: trimmedEmail } })
  }

  return (
    <div className="app-page forgot-screen" dir={en ? 'ltr' : 'rtl'}>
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
          <h1 className="app-title">{en ? 'Forgot password' : 'نسيت كلمة السر'}</h1>
        </div>

        <p className="app-subtitle">
          {en ? 'Enter your email and we will send you a verification code to reset your password.' : 'اكتب بريدك الإلكتروني وسنرسل لك رمز تحقق لإعادة تعيين كلمة السر.'}
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <div className="field">
          <label htmlFor="email">{en ? 'Email address' : 'البريد الإلكتروني'}</label>
          <input
            id="email"
            className="input"
            type="email"
            dir="ltr"
            placeholder="name@email.com"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          className={`btn btn-primary forgot-send${loading ? ' is-loading' : ''}`}
          disabled={loading}
        >
          {loading ? (en ? 'Sending...' : 'جاري الإرسال...') : (en ? 'Send code' : 'إرسال الرمز')}
        </button>

        <Link to="/login" className="btn forgot-back">
          {en ? 'Back to sign in' : 'العودة لتسجيل الدخول'}
        </Link>
      </form>
    </div>
  )
}

export default ForgotPassword
