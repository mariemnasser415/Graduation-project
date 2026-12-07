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
      <div className="login-card">
        <section className="login-form-panel" aria-labelledby="login-title">
          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="app-header">
              <h1 className="app-title" id="login-title">{en ? 'Sign in' : 'تسجيل الدخول'}</h1>
              <p className="login-subtitle">{en ? 'Sign in to continue to your contracts and analysis.' : 'سجّلي الدخول لمتابعة عقودك وتحليلاتك.'}</p>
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

            <div className="login-form-options">
              <Link to="/forgot-password" className="link-brand login-forgot">
                {en ? 'Forgot password?' : 'نسيت كلمة السر؟'}
              </Link>
            </div>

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
        </section>

        <aside className="login-aside" aria-label={en ? 'LegalLens brand' : 'هوية LegalLens'}>
          <div className="login-brand-block">
            <AuthBrand />
            <p className="login-brand-support">{en ? 'Your intelligent legal companion' : 'مساعدك القانوني الذكي'}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default LoginPage
