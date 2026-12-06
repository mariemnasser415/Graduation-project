import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { authService } from '../Services/authservice'
import { addNotification } from '../Services/notifications'
import { useLanguage } from '../LanguageContext'
import AuthBrand from '../components/AuthBrand'
import './Common.css'
import './VerifyCodePage.css'

const CODE_LENGTH = 6
const RESEND_SECONDS = 45

function formatTime(total) {
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

function VerifyCodePage() {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const en = language === 'en'
  const { state } = useLocation()
  const email = state?.email

  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(''))
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS)
  const inputs = useRef([])

  useEffect(() => {
    if (secondsLeft <= 0) return undefined

    const id = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000)
    return () => clearTimeout(id)
  }, [secondsLeft])

  if (!email) {
    return <Navigate to="/forgot-password" replace />
  }

  function focusBox(index) {
    inputs.current[
      Math.min(Math.max(index, 0), CODE_LENGTH - 1)
    ]?.focus()
  }

  function handleChange(index, value) {
    const digit = value.replace(/\D/g, '').slice(-1)

    setDigits((previous) =>
      previous.map((current, currentIndex) =>
        currentIndex === index ? digit : current,
      ),
    )
    setError('')

    if (digit) focusBox(index + 1)
  }

  function handleKeyDown(index, event) {
    if (event.key === 'Backspace' && !digits[index]) {
      focusBox(index - 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusBox(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  function handlePaste(event) {
    const pasted = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, CODE_LENGTH)

    if (!pasted) return

    event.preventDefault()
    setDigits(
      Array.from({ length: CODE_LENGTH }, (_, index) => pasted[index] ?? ''),
    )
    setError('')
    focusBox(pasted.length)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const code = digits.join('')

    if (code.length < CODE_LENGTH) {
      setError(en ? `Enter all ${CODE_LENGTH} digits.` : `اكتب الرمز كاملًا (${CODE_LENGTH} أرقام)`)
      return
    }

    setLoading(true)
    setError('')
    try {
      await authService.verifyCode({ email, code })
      addNotification(en ? 'Code verified successfully.' : 'تم التحقق من الرمز بنجاح.')
      navigate('/reset-password', { state: { email, code }, replace: true })
    } catch (err) {
      setError(err.message || (en ? 'The verification code is incorrect.' : 'رمز التحقق غير صحيح.'))
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    if (secondsLeft > 0 || loading) return

    setDigits(Array(CODE_LENGTH).fill(''))
    setError('')
    setInfo('')
    setLoading(true)
    focusBox(0)

    try {
      await authService.forgotPassword({ email })
      setSecondsLeft(RESEND_SECONDS)
      setInfo(en ? 'A new code was sent to your email.' : 'تم إرسال رمز جديد إلى بريدك الإلكتروني')
      addNotification(en ? 'A new verification code was requested.' : 'تم طلب إعادة إرسال رمز التحقق.')
    } catch (err) {
      setError(err.message || (en ? 'Could not resend the code.' : 'تعذر إعادة إرسال الرمز.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-page verify-screen" dir={en ? 'ltr' : 'rtl'}>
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
          <h1 className="app-title">{en ? 'Enter verification code' : 'إدخال رمز التحقق'}</h1>
        </div>

        <p className="app-subtitle">
          {en ? `We sent a ${CODE_LENGTH}-digit code to your email.` : `أرسلنا رمزًا من ${CODE_LENGTH} أرقام إلى بريدك الإلكتروني.`}
        </p>
        <p className="verify-email" dir="ltr">
          {email}
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {info && (
          <div className="alert alert-success" role="status">
            {info}
          </div>
        )}

        <div className="otp-row" dir="ltr" onPaste={handlePaste}>
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                inputs.current[index] = element
              }}
              className={`otp-box${error ? ' otp-box-error' : ''}`}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              value={digit}
              onChange={(event) => handleChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onFocus={(event) => event.target.select()}
              disabled={loading}
              aria-label={en ? `Digit ${index + 1} of ${CODE_LENGTH}` : `الرقم ${index + 1} من ${CODE_LENGTH}`}
              autoFocus={index === 0}
            />
          ))}
        </div>

        <p className="verify-timer">
          {secondsLeft > 0 ? (
            <>
              {en ? 'Resend code in ' : 'إعادة إرسال الرمز بعد '}
              <span dir="ltr">{formatTime(secondsLeft)}</span>
            </>
          ) : (
            <button
              type="button"
              className="verify-resend"
              onClick={handleResend}
              disabled={loading}
            >
              {en ? 'Resend code' : 'إعادة إرسال الرمز'}
            </button>
          )}
        </p>

        <button type="submit" className={`btn btn-primary${loading ? ' is-loading' : ''}`} disabled={loading}>
          {loading ? (en ? 'Verifying...' : 'جاري التحقق...') : (en ? 'Verify' : 'تحقق')}
        </button>

        <button
          type="button"
          className="btn verify-back"
          onClick={() => navigate('/forgot-password')}
          disabled={loading}
        >
          {en ? 'Back' : 'العودة'}
        </button>
      </form>
    </div>
  )
}

export default VerifyCodePage
