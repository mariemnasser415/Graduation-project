import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addNotification } from '../Services/notifications'
import { useLanguage } from '../LanguageContext'
import { validateEmail, validateEgyptianPhone, validateFullName, validateOptionalText } from '../Services/validators'
import './Common.css'
import './ProfileEditPage.css'

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || {}
  } catch {
    return {}
  }
}

function ProfileEditPage() {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const en = language === 'en'
  const [user, setUser] = useState(readUser)
  const [saved, setSaved] = useState(false)
  const [errors, setErrors] = useState({})

  function update(field, value) {
    setUser((current) => ({ ...current, [field]: value }))
    setSaved(false)
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {
      fullName: validateFullName(user.fullName, language),
      email: validateEmail(user.email || (user.identifier?.includes('@') ? user.identifier : ''), { language }),
      phone: validateEgyptianPhone(user.phone, { required: false, language }),
      country: validateOptionalText(user.country, en ? 'Country' : 'البلد', language),
      gender: user.gender && !['أنثى', 'ذكر', 'أفضل عدم التحديد'].includes(user.gender)
        ? (en ? 'Choose a valid gender.' : 'اختاري قيمة صحيحة للنوع.')
        : '',
      age: user.age && (!Number.isFinite(Number(user.age)) || Number(user.age) < 1 || Number(user.age) > 120)
        ? (en ? 'Age must be a number from 1 to 120.' : 'العمر يجب أن يكون رقمًا من 1 إلى 120.')
        : '',
      birthDate: user.birthDate && user.birthDate > new Date().toISOString().slice(0, 10)
        ? (en ? 'Date of birth cannot be in the future.' : 'تاريخ الميلاد لا يمكن أن يكون في المستقبل.')
        : '',
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    const normalizedUser = { ...user, fullName: String(user.fullName || '').trim() }

    try {
      localStorage.setItem('user', JSON.stringify(normalizedUser))
      window.dispatchEvent(new Event('profile-updated'))
      setUser(normalizedUser)
      addNotification(en ? 'Your profile was updated.' : 'تم تعديل بياناتك بنجاح.')
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }

  return (
    <main className="app-page profile-screen profile-edit-screen" dir={en ? 'ltr' : 'rtl'}>
      <section className="app-container">
        <header className="app-header">
          <button
            className="back-btn"
            type="button"
            onClick={() => navigate('/profile')}
            aria-label={en ? 'Back to profile' : 'رجوع للملف الشخصي'}
          >
            ‹
          </button>
          <h1 className="app-title">{en ? 'Edit profile' : 'تعديل البيانات'}</h1>
        </header>

        <form className="card profile-form" onSubmit={handleSubmit} noValidate>
          {Object.values(errors).some(Boolean) && <div className="alert alert-error" role="alert">{en ? 'Review the highlighted information before saving.' : 'راجعي البيانات الموضحة قبل الحفظ.'}</div>}
          <label className="profile-row">
            {en ? 'Full name' : 'الاسم بالكامل'}
            <input
              value={user.fullName || ''}
              onChange={(event) => update('fullName', event.target.value)}
              placeholder={en ? 'Enter your full name' : 'اكتب اسمك بالكامل'}
              required
              aria-invalid={Boolean(errors.fullName)}
            />
            {errors.fullName && <small className="field-error" role="alert">{errors.fullName}</small>}
          </label>

          <label className="profile-row">
            {en ? 'Email address' : 'البريد الإلكتروني'}
            <input
              type="email"
              dir="ltr"
              value={
                user.email ||
                (user.identifier?.includes('@') ? user.identifier : '')
              }
              onChange={(event) => {
                const email = event.target.value
                setUser((current) => ({
                  ...current,
                  email,
                  identifier: email,
                }))
                setSaved(false)
              }}
              placeholder="name@example.com"
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && <small className="field-error" role="alert">{errors.email}</small>}
          </label>

          <label className="profile-row">
            {en ? 'Gender' : 'النوع'}
            <select
              value={user.gender || ''}
              onChange={(event) => update('gender', event.target.value)}
              aria-invalid={Boolean(errors.gender)}
            >
              <option value="">{en ? 'Choose gender' : 'اختاري النوع'}</option>
              <option value="أنثى">{en ? 'Female' : 'أنثى'}</option>
              <option value="ذكر">{en ? 'Male' : 'ذكر'}</option>
              <option value="أفضل عدم التحديد">{en ? 'Prefer not to say' : 'أفضل عدم التحديد'}</option>
            </select>
            {errors.gender && <small className="field-error" role="alert">{errors.gender}</small>}
          </label>

          <label className="profile-row">
            {en ? 'Date of birth' : 'تاريخ الميلاد'}
            <input
              type="date"
              value={user.birthDate || ''}
              onChange={(event) => update('birthDate', event.target.value)}
            />
            {errors.birthDate && <small className="field-error" role="alert">{errors.birthDate}</small>}
          </label>

          <label className="profile-row">
            {en ? 'Country' : 'البلد'}
            <input
              value={user.country || ''}
              onChange={(event) => update('country', event.target.value)}
              placeholder={en ? 'For example: Egypt' : 'مثال: مصر'}
              aria-invalid={Boolean(errors.country)}
            />
            {errors.country && <small className="field-error" role="alert">{errors.country}</small>}
          </label>

          <label className="profile-row">
            {en ? 'Age' : 'العمر'}
            <input
              type="number"
              min="1"
              max="120"
              value={user.age || ''}
              onChange={(event) => update('age', event.target.value)}
              placeholder={en ? 'Enter your age' : 'اكتب عمرك'}
              aria-invalid={Boolean(errors.age)}
            />
            {errors.age && <small className="field-error" role="alert">{errors.age}</small>}
          </label>

          <label className="profile-row">
            {en ? 'Phone number' : 'رقم الهاتف'}
            <input
              type="tel"
              dir="ltr"
              value={user.phone || ''}
              onChange={(event) => update('phone', event.target.value)}
              placeholder="01xxxxxxxxx"
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <small className="field-error" role="alert">{errors.phone}</small>}
          </label>

          <button className="btn btn-primary" type="submit">
            {en ? 'Save profile' : 'حفظ البيانات'}
          </button>

          {saved && (
            <p className="profile-success" role="status">
              {en ? 'Profile saved and notification added.' : 'تم حفظ البيانات وإضافة إشعار بنجاح.'}
            </p>
          )}
        </form>
      </section>
    </main>
  )
}

export default ProfileEditPage
