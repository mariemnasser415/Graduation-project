import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addNotification } from '../Services/notifications'
import { normalizeDigits, validateAddress, validateEmail, validateEgyptianPhone, validateFullName, validateIdentityNumber, validateNationality } from '../Services/validators'
import { useLanguage } from '../LanguageContext'
import './Common.css'
import './TenantInfoPage.css'

const initialForm = {
  fullName: '',
  nationality: '',
  identityNumber: '',
  phone: '',
  email: '',
  address: '',
  capacity: 'owner',
}

function LandlordInfoPage() {
  const navigate = useNavigate()
  const { language, t } = useLanguage()
  const [form, setForm] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('contractLandlordData') || 'null')
      return saved && typeof saved === 'object' ? { ...initialForm, ...saved } : initialForm
    } catch {
      return initialForm
    }
  })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  function handleChange(event) {
    const { name, value } = event.target
    const nextValue = name === 'identityNumber' ? normalizeDigits(value) : value
    const identityError =
      name === 'identityNumber' && /[^0-9]/.test(nextValue)
        ? t('identityDigitsOnly')
        : ''
    setForm((current) => ({ ...current, [name]: nextValue }))
    setError('')
    setFieldErrors((current) => ({
      ...current,
      [name]: name === 'identityNumber' ? identityError : '',
    }))
  }
  function handleSubmit(event) {
    event.preventDefault()
    const landlord = {
      ...form,
      fullName: form.fullName.trim(),
      nationality: form.nationality.trim(),
      identityNumber: form.identityNumber.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
    }

    const validationErrors = {
      fullName: validateFullName(landlord.fullName, language),
      nationality: validateNationality(landlord.nationality, language),
      identityNumber: validateIdentityNumber(landlord.identityNumber, language),
      phone: validateEgyptianPhone(landlord.phone, { language }),
      email: validateEmail(landlord.email, { language }),
      address: validateAddress(landlord.address, language),
      capacity: ['owner', 'agent'].includes(landlord.capacity)
        ? ''
        : t('chooseCapacity'),
    }
    setFieldErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) {
      setError(t('reviewData'))
      return
    }

    try {
      localStorage.setItem('contractLandlordData', JSON.stringify(landlord))
      addNotification(t('landlordSaved'))
      navigate('/contract-created')
    } catch {
      setError(t('saveError'))
    }
  }

  return (
    <main className="app-page tenant-page" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <section className="app-container tenant-container">
        <header className="app-header">
          <button
            type="button"
            className="back-btn"
            onClick={() => navigate('/tenant-data')}
            aria-label={t('back')}
          >
            ‹
          </button>
          <h1 className="app-title">{t('landlordTitle')}</h1>
        </header>

        <p className="tenant-description">{t('landlordDesc')}</p>

        <form className="card tenant-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <label className="tenant-field">
            {t('landlordCapacity')}
            <select name="capacity" value={form.capacity} onChange={handleChange} aria-invalid={Boolean(fieldErrors.capacity)}>
              <option value="owner">{t('owner')}</option>
              <option value="agent">{t('agent')}</option>
            </select>
            {fieldErrors.capacity && <small className="field-error" role="alert">{fieldErrors.capacity}</small>}
          </label>

          <label className="tenant-field">
            <span>{t('fullName')} <span className="required-mark" aria-hidden="true">*</span></span>
            <input
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder={t('fullNamePh')}
              autoComplete="off"
              required
              aria-invalid={Boolean(fieldErrors.fullName)}
            />
            {fieldErrors.fullName && <small className="field-error" role="alert">{fieldErrors.fullName}</small>}
          </label>

          <label className="tenant-field">
            {t('nationality')}
            <input
              name="nationality"
              value={form.nationality}
              onChange={handleChange}
              placeholder={t('nationalityPh')}
              aria-invalid={Boolean(fieldErrors.nationality)}
            />
            {fieldErrors.nationality && <small className="field-error" role="alert">{fieldErrors.nationality}</small>}
          </label>

          <label className="tenant-field">
            <span>{t('identityNumber')} <span className="required-mark" aria-hidden="true">*</span></span>
            <input
              name="identityNumber"
              maxLength={14}
              value={form.identityNumber}
              onChange={handleChange}
              placeholder={t('idNumberPh')}
              required
              aria-invalid={Boolean(fieldErrors.identityNumber)}
            />
            {fieldErrors.identityNumber && <small className="field-error" role="alert">{fieldErrors.identityNumber}</small>}
          </label>

          <label className="tenant-field">
            <span>{t('phone')} <span className="required-mark" aria-hidden="true">*</span></span>
            <input
              name="phone"
              type="tel"
              dir="ltr"
              value={form.phone}
              onChange={handleChange}
              placeholder={t('phonePh')}
              required
              aria-invalid={Boolean(fieldErrors.phone)}
            />
            {fieldErrors.phone && <small className="field-error" role="alert">{fieldErrors.phone}</small>}
          </label>

          <label className="tenant-field">
            {t('email')}
            <input
              name="email"
              type="email"
              dir="ltr"
              value={form.email}
              onChange={handleChange}
              placeholder="name@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
            />
            {fieldErrors.email && <small className="field-error" role="alert">{fieldErrors.email}</small>}
          </label>

          <label className="tenant-field">
            <span>{t('landlordAddress')} <span className="required-mark" aria-hidden="true">*</span></span>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder={t('addressPh')}
              rows={3}
              required
              aria-invalid={Boolean(fieldErrors.address)}
            />
            {fieldErrors.address && <small className="field-error" role="alert">{fieldErrors.address}</small>}
          </label>

          <button className="btn btn-primary" type="submit">
            {t('saveContinue')}
          </button>
        </form>
      </section>
    </main>
  )
}

export default LandlordInfoPage
