import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addNotification } from '../Services/notifications'
import { normalizeDigits, validateParty } from '../Services/validators'
import { useLanguage } from '../LanguageContext'
import './Common.css'
import './TenantInfoPage.css'

const emptyParty = {
  fullName: '',
  nationality: '',
  identityNumber: '',
  phone: '',
  email: '',
  occupation: '',
  address: '',
}

function PartyFields({ title, party, errors = {}, onChange, prefix }) {
  const { language, t } = useLanguage()
  return (
    <fieldset className="tenant-party">
      <legend>{title}</legend>

      <label className="tenant-field">
        <span>{t('fullName')} <span className="required-mark" aria-hidden="true">*</span></span>
        <input
          type="text"
          value={party.fullName}
          onChange={(event) => onChange('fullName', event.target.value)}
          placeholder={t('fullNamePh')}
          autoComplete="name"
          required
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? `${prefix}-fullName-error` : undefined}
        />
        {errors.fullName && <small id={`${prefix}-fullName-error`} className="field-error" role="alert">{errors.fullName}</small>}
      </label>

      <label className="tenant-field">
        {t('nationality')}
        <input
          type="text"
          value={party.nationality}
          onChange={(event) => onChange('nationality', event.target.value)}
          placeholder={t('nationalityPh')}
          autoComplete="country-name"
          aria-invalid={Boolean(errors.nationality)}
          aria-describedby={errors.nationality ? `${prefix}-nationality-error` : undefined}
        />
        {errors.nationality && <small id={`${prefix}-nationality-error`} className="field-error" role="alert">{errors.nationality}</small>}
      </label>

      <label className="tenant-field">
        <span>{t('identityNumber')} <span className="required-mark" aria-hidden="true">*</span></span>
        <input
          type="text"
          maxLength={14}
          value={party.identityNumber}
          onChange={(event) => onChange('identityNumber', normalizeDigits(event.target.value))}
          placeholder={t('identityNumberPh')}
          required
          aria-invalid={Boolean(errors.identityNumber)}
          aria-describedby={errors.identityNumber ? `${prefix}-identityNumber-error` : undefined}
        />
        {errors.identityNumber && <small id={`${prefix}-identityNumber-error`} className="field-error" role="alert">{errors.identityNumber}</small>}
      </label>

      <label className="tenant-field">
        <span>{t('phone')} <span className="required-mark" aria-hidden="true">*</span></span>
        <input
          type="tel"
          dir="ltr"
          value={party.phone}
          onChange={(event) => onChange('phone', event.target.value)}
          placeholder={t('phonePh')}
          autoComplete="tel"
          required
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? `${prefix}-phone-error` : undefined}
        />
        {errors.phone && <small id={`${prefix}-phone-error`} className="field-error" role="alert">{errors.phone}</small>}
      </label>

      <label className="tenant-field">
        {t('email')}
        <input
          type="email"
          dir="ltr"
          value={party.email}
          onChange={(event) => onChange('email', event.target.value)}
          placeholder={t('emailPh')}
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? `${prefix}-email-error` : undefined}
        />
        {errors.email && <small id={`${prefix}-email-error`} className="field-error" role="alert">{errors.email}</small>}
      </label>

      <label className="tenant-field">
        {t('occupation')}
        <input
          value={party.occupation}
          onChange={(event) => onChange('occupation', event.target.value)}
          placeholder={language === 'en' ? 'Enter the occupation' : 'اكتبي المهنة'}
          autoComplete="organization-title"
          aria-invalid={Boolean(errors.occupation)}
          aria-describedby={errors.occupation ? `${prefix}-occupation-error` : undefined}
        />
        {errors.occupation && <small id={`${prefix}-occupation-error`} className="field-error" role="alert">{errors.occupation}</small>}
      </label>

      <label className="tenant-field">
        <span>{t('addressResidence')} <span className="required-mark" aria-hidden="true">*</span></span>
        <textarea
          value={party.address}
          onChange={(event) => onChange('address', event.target.value)}
          placeholder={t('addressPh')}
          rows={3}
          autoComplete="street-address"
          required
          aria-invalid={Boolean(errors.address)}
          aria-describedby={errors.address ? `${prefix}-address-error` : undefined}
        />
        {errors.address && <small id={`${prefix}-address-error`} className="field-error" role="alert">{errors.address}</small>}
      </label>
    </fieldset>
  )
}

function TenantInfoPage() {
  const navigate = useNavigate()
  const { language, t } = useLanguage()
  const [parties, setParties] = useState({
    lessor: { ...emptyParty },
    tenant: { ...emptyParty },
    partyOne: { ...emptyParty },
    partyTwo: { ...emptyParty },
  })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const contractType = localStorage.getItem('contractType') || ''
  const isRental = ['residential', 'commercial', 'furnished'].includes(
    contractType,
  )

  function updateParty(group, field, value) {
    const nextValue = field === 'identityNumber' ? normalizeDigits(value) : value
    const identityError =
      field === 'identityNumber' && /[^0-9]/.test(nextValue)
        ? t('identityDigitsOnly')
        : ''
    setParties((current) => ({
      ...current,
      [group]: { ...current[group], [field]: nextValue },
    }))
    setError('')
    setFieldErrors((current) => ({
      ...current,
      [group]: { ...current[group], [field]: identityError },
    }))
  }
  function handleSubmit(event) {
    event.preventDefault()

    const activeParties = isRental
      ? { lessor: parties.lessor, tenant: parties.tenant }
      : { partyOne: parties.partyOne, partyTwo: parties.partyTwo }
    const nextFieldErrors = Object.fromEntries(
      Object.entries(activeParties).map(([key, party]) => [key, validateParty(party, language)]),
    )
    setFieldErrors(nextFieldErrors)
    if (Object.values(nextFieldErrors).some((errors) => Object.values(errors).some(Boolean))) {
      setError(t('reviewData'))
      return
    }

    const data = isRental
      ? {
          contractType,
          lessor: parties.lessor,
          tenant: parties.tenant,
        }
      : {
          contractType,
          contractTypeName: localStorage.getItem('otherContractType') || '',
          partyOne: parties.partyOne,
          partyTwo: parties.partyTwo,
        }

    try {
      localStorage.setItem('contractParties', JSON.stringify(data))
      addNotification(t('partiesSaved'))
      navigate('/analyze')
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
            onClick={() => navigate('/contract-type')}
            aria-label={t('back')}
          >
            ‹
          </button>
          <h1 className="app-title">
            {isRental ? t('tenantLandlordTitle') : t('partiesTitle')}
          </h1>
        </header>

        <p className="tenant-description">
          {isRental
            ? t('tenantLandlordDesc')
            : t('partiesDesc')}
        </p>

        <form className="card tenant-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {isRental ? (
            <>
              <PartyFields
                title={t('landlordTitle')}
                party={parties.lessor}
                errors={fieldErrors.lessor}
                prefix="lessor"
                onChange={(field, value) =>
                  updateParty('lessor', field, value)
                }
              />
              <PartyFields
                title={t('tenant')}
                party={parties.tenant}
                errors={fieldErrors.tenant}
                prefix="tenant"
                onChange={(field, value) =>
                  updateParty('tenant', field, value)
                }
              />
            </>
          ) : (
            <>
              <PartyFields
                title={language === 'en' ? 'First party details' : 'بيانات الطرف الأول'}
                party={parties.partyOne}
                errors={fieldErrors.partyOne}
                prefix="party-one"
                onChange={(field, value) =>
                  updateParty('partyOne', field, value)
                }
              />
              <PartyFields
                title={language === 'en' ? 'Second party details' : 'بيانات الطرف الثاني'}
                party={parties.partyTwo}
                errors={fieldErrors.partyTwo}
                prefix="party-two"
                onChange={(field, value) =>
                  updateParty('partyTwo', field, value)
                }
              />
            </>
          )}

          <button className="btn btn-primary" type="submit">
            {t('saveContinue')}
          </button>
        </form>
      </section>
    </main>
  )
}

export default TenantInfoPage
