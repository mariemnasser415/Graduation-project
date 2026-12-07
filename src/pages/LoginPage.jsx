import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../Services/authservice'
import { addNotification } from '../Services/notifications'
import { validateIdentifier, validatePassword } from '../Services/validators'
import { useLanguage } from '../LanguageContext'
import AuthBrand from '../components/AuthBrand'
import PasswordInput from '../components/PasswordInput'
import './Common.css'
import './LoginPage.css'


function LoginPage() {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const en = language === 'en'
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    const identifierError = validateIdentifier(identifier, language)
    const passwordError = validatePassword(password, language)
    if (identifierError || passwordError) {
      setError(identifierError || passwordError)
      return
    }

    setLoading(true)
    setError('')

    try {
      const loginResult = await authService.login({
        identifier: identifier.trim(),
        password,
        language,
      })

      addNotification(en ? 'Signed in successfully.' : 'تم تسجيل الدخول بنجاح.')
      setSuccess(true)
      const destination = loginResult.user?.role === 'admin' ? '/admin' : '/dashboard'
      window.setTimeout(() => navigate(destination, { replace: true }), 650)
    } catch (err) {
      setError(err.message || (en ? 'Could not sign in. Please try again.' : 'تعذر تسجيل الدخول. حاولي مرة أخرى.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-page login-screen" dir={en ? 'ltr' : 'rtl'}>
      <form className="app-container" onSubmit={handleSubmit} noValidate>
        <AuthBrand />
        <div className="app-header">
          <div className="icon-box" aria-hidden="true">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
              <path d="M14 3v5h5M9 13h6M9 17h6" />
            </svg>
          </div>
          <h1 className="app-title">{en ? 'Welcome back' : 'مرحبا بعودتك'}</h1>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="auth-success-message" role="status">
            <span aria-hidden="true">✓</span>
            {en ? 'Signed in successfully. Welcome back!' : 'تم تسجيل الدخول بنجاح، أهلًا بعودتك!'}
          </div>
        )}

        <div className="field">
          <label htmlFor="identifier">{en ? 'Email or phone number' : 'البريد الإلكتروني أو رقم الهاتف'}</label>
          <input
            id="identifier"
            className="input"
            type="text"
            dir="ltr"
            placeholder="name@gmail.com"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="field">
          <label htmlFor="password">{en ? 'Password' : 'كلمة السر'}</label>
          <PasswordInput
            id="password"
            className="input"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
        </div>

        <Link to="/forgot-password" className="link-brand login-forgot">
          {en ? 'Forgot password?' : 'نسيت كلمة السر؟'}
        </Link>

        <button type="submit" className={`btn btn-primary${loading ? ' is-loading' : ''}`} disabled={loading || success}>
          {success ? (en ? 'Welcome!' : 'أهلًا بك!') : loading ? (en ? 'Signing in...' : 'جاري الدخول...') : (en ? 'Sign in' : 'تسجيل الدخول')}
        </button>

        <p className="login-footer">
          <span>{en ? "Don't have an account?" : 'ليس لديك حساب؟'}</span>
          <Link to="/register" className="link-brand">
            {en ? 'Create account' : 'إنشاء حساب'}
          </Link>
        </p>
      </form>
    </div>
  )
}

export default LoginPage
