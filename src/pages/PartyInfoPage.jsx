import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { addNotification } from '../Services/notifications'
import { normalizeDigits, validateParty } from '../Services/validators'
import { useLanguage } from '../LanguageContext'
import ContractProgress from '../components/ContractProgress'
import './Common.css'
import './TenantInfoPage.css'

const roleKeys = {
  residential: ['landlord', 'tenant'],
  commercial: ['landlord', 'tenant'],
  furnished: ['landlord', 'tenant'],
  sale: ['seller', 'buyer'],
  employment: ['employer', 'employee'],
  services: ['serviceProvider', 'customer'],
  partnership: ['partnerOne', 'partnerTwo'],
  confidentiality: ['disclosingParty', 'receivingParty'],
  other: ['firstParty', 'secondParty'],
}

const emptyParty = {
  fullName: '',
  identityNumber: '',
  phone: '',
  email: '',
  address: '',
}

function readDraft() {
  try {
    const saved = JSON.parse(
      localStorage.getItem('contractPartiesDraft') || '{}',
    )
    return saved && typeof saved === 'object' ? saved : {}
  } catch {
    return {}
  }
}

function normalize(value) {
  return String(value || '').trim().toLowerCase()
}

function PartyInfoPage() {
  const navigate = useNavigate()
  const { step } = useParams()
  const { language, t } = useLanguage()

  const isFirst = step === 'first'
  const isSecond = step === 'second'

  const [form, setForm] = useState(emptyParty)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const contractType = localStorage.getItem('contractType') || 'other'
  const roleNames = roleKeys[contractType] || roleKeys.other
  const role = t(isFirst ? roleNames[0] : roleNames[1])
  const fieldKey = isFirst ? 'firstParty' : 'secondParty'

  useEffect(() => {
    const draft = readDraft()
    setForm({ ...emptyParty, ...(draft[fieldKey] || {}) })
    setError('')
  }, [fieldKey])

  if (!isFirst && !isSecond) {
    return <Navigate to="/contract-type" replace />
  }

  function update(name, value) {
    const nextValue = name === 'identityNumber' ? normalizeDigits(value) : value
    setForm((current) => ({ ...current, [name]: nextValue }))
    setError('')
    setFieldErrors((current) => ({
      ...current,
      [name]:
        name === 'identityNumber' && /[^0-9]/.test(nextValue)
          ? t('identityDigitsOnly')
          : '',
    }))
  }
  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const currentParty = {
      ...form,
      fullName: form.fullName.trim(),
      identityNumber: form.identityNumber.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
    }

    const validationErrors = validateParty(currentParty, language)
    setFieldErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) {
      setError(t('reviewData'))
      return
    }

    try {
      const draft = readDraft()

      if (isSecond) {
        const firstParty = draft.firstParty || {}
        const sameIdentity =
          normalize(currentParty.identityNumber) ===
          normalize(firstParty.identityNumber)

        if (sameIdentity) {
          setError(t('sameIdentity'))
          return
        }
      }

      draft[fieldKey] = currentParty

      if (isFirst) {
        localStorage.setItem('contractPartiesDraft', JSON.stringify(draft))
        navigate('/party-info/second')
        return
      }

      const contractParties = {
        contractType,
        otherContractType: localStorage.getItem('otherContractType') || '',
        ...draft,
      }

      localStorage.setItem('contractParties', JSON.stringify(contractParties))
      localStorage.removeItem('contractPartiesDraft')

     addNotification(t('partiesSaved'))
     navigate('/contract-created')
    } catch {
      setError(t('partySaveError'))
    }
  }

  return (
    <main className="app-page tenant-page" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <section className="app-container tenant-container">
        <header className="app-header">
          <button
            type="button"
            className="back-btn"
            onClick={() =>
              navigate(isFirst ? '/contract-type' : '/party-info/first')
            }
            aria-label={t('back')}
          >
            ‹
          </button>

          <h1 className="app-title">{language === 'en' ? `${role} details` : `بيانات ${role}`}</h1>
        </header>

        <ContractProgress currentStep={2} />

        <p className="tenant-description">
          {isFirst
            ? t('partyFirstDescription').replace('{role}', role)
            : t('partySecondDescription').replace('{role}', role)}
        </p>

        <form className="card tenant-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <label className="tenant-field">
            <span>{t('fullName')} <span className="required-mark" aria-hidden="true">*</span></span>
            <input
              type="text"
              value={form.fullName}
              onChange={(event) => update('fullName', event.target.value)}
              placeholder={t('fullNamePh')}
              autoComplete="name"
              required
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={fieldErrors.fullName ? `${fieldKey}-fullName-error` : undefined}
            />
            {fieldErrors.fullName && <small id={`${fieldKey}-fullName-error`} className="field-error" role="alert">{fieldErrors.fullName}</small>}
          </label>

          <label className="tenant-field">
            <span>{t('identityNumber')} <span className="required-mark" aria-hidden="true">*</span></span>
            <input
              type="text"
              value={form.identityNumber}
              onChange={(event) => update('identityNumber', normalizeDigits(event.target.value))}
              maxLength={14}
              required
              aria-invalid={Boolean(fieldErrors.identityNumber)}
              aria-describedby={fieldErrors.identityNumber ? `${fieldKey}-identityNumber-error` : undefined}
            />
            {fieldErrors.identityNumber && <small id={`${fieldKey}-identityNumber-error`} className="field-error" role="alert">{fieldErrors.identityNumber}</small>}
          </label>

          <label className="tenant-field">
            <span>{t('phone')} <span className="required-mark" aria-hidden="true">*</span></span>
            <input
              type="tel"
              dir="ltr"
              value={form.phone}
              onChange={(event) => update('phone', event.target.value)}
              placeholder={t('phonePh')}
              autoComplete="tel"
              required
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={fieldErrors.phone ? `${fieldKey}-phone-error` : undefined}
            />
            {fieldErrors.phone && <small id={`${fieldKey}-phone-error`} className="field-error" role="alert">{fieldErrors.phone}</small>}
          </label>

          <label className="tenant-field">
            {t('email')}
            <input
              type="email"
              dir="ltr"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              placeholder={t('emailPh')}
              autoComplete="email"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? `${fieldKey}-email-error` : undefined}
            />
            {fieldErrors.email && <small id={`${fieldKey}-email-error`} className="field-error" role="alert">{fieldErrors.email}</small>}
          </label>

          <label className="tenant-field">
            <span>{t('address')} <span className="required-mark" aria-hidden="true">*</span></span>
            <textarea
              value={form.address}
              onChange={(event) => update('address', event.target.value)}
              rows={3}
              autoComplete="street-address"
              required
              aria-invalid={Boolean(fieldErrors.address)}
              aria-describedby={fieldErrors.address ? `${fieldKey}-address-error` : undefined}
            />
            {fieldErrors.address && <small id={`${fieldKey}-address-error`} className="field-error" role="alert">{fieldErrors.address}</small>}
          </label>

          <button className="btn btn-primary" type="submit">
            {isFirst ? t('nextSecondParty') : t('saveContinue')}
          </button>
        </form>
      </section>
    </main>
  )
}

export default PartyInfoPage
