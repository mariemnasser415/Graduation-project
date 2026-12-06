import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addNotification } from '../Services/notifications'
import { normalizeDigits, validateParty } from '../Services/validators'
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
  return (
    <fieldset className="tenant-party">
      <legend>{title}</legend>

      <label className="tenant-field">
        <span>الاسم بالكامل <span className="required-mark" aria-hidden="true">*</span></span>
        <input
          type="text"
          value={party.fullName}
          onChange={(event) => onChange('fullName', event.target.value)}
          placeholder="اكتبي الاسم كما يظهر في الهوية"
          autoComplete="name"
          required
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? `${prefix}-fullName-error` : undefined}
        />
        {errors.fullName && <small id={`${prefix}-fullName-error`} className="field-error" role="alert">{errors.fullName}</small>}
      </label>

      <label className="tenant-field">
        الجنسية
        <input
          type="text"
          value={party.nationality}
          onChange={(event) => onChange('nationality', event.target.value)}
          placeholder="مثال: مصرية"
          autoComplete="country-name"
          aria-invalid={Boolean(errors.nationality)}
          aria-describedby={errors.nationality ? `${prefix}-nationality-error` : undefined}
        />
        {errors.nationality && <small id={`${prefix}-nationality-error`} className="field-error" role="alert">{errors.nationality}</small>}
      </label>

      <label className="tenant-field">
        <span>رقم الهوية (14 رقمًا) <span className="required-mark" aria-hidden="true">*</span></span>
        <input
          type="text"
          maxLength={14}
          value={party.identityNumber}
          onChange={(event) => onChange('identityNumber', normalizeDigits(event.target.value))}
          placeholder="أدخلي رقم الهوية"
          required
          aria-invalid={Boolean(errors.identityNumber)}
          aria-describedby={errors.identityNumber ? `${prefix}-identityNumber-error` : undefined}
        />
        {errors.identityNumber && <small id={`${prefix}-identityNumber-error`} className="field-error" role="alert">{errors.identityNumber}</small>}
      </label>

      <label className="tenant-field">
        <span>رقم الهاتف <span className="required-mark" aria-hidden="true">*</span></span>
        <input
          type="tel"
          dir="ltr"
          value={party.phone}
          onChange={(event) => onChange('phone', event.target.value)}
          placeholder="01xxxxxxxxx"
          autoComplete="tel"
          required
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? `${prefix}-phone-error` : undefined}
        />
        {errors.phone && <small id={`${prefix}-phone-error`} className="field-error" role="alert">{errors.phone}</small>}
      </label>

      <label className="tenant-field">
        البريد الإلكتروني
        <input
          type="email"
          dir="ltr"
          value={party.email}
          onChange={(event) => onChange('email', event.target.value)}
          placeholder="name@example.com"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? `${prefix}-email-error` : undefined}
        />
        {errors.email && <small id={`${prefix}-email-error`} className="field-error" role="alert">{errors.email}</small>}
      </label>

      <label className="tenant-field">
        المهنة
        <input
          value={party.occupation}
          onChange={(event) => onChange('occupation', event.target.value)}
          placeholder="اكتبي المهنة"
          autoComplete="organization-title"
          aria-invalid={Boolean(errors.occupation)}
          aria-describedby={errors.occupation ? `${prefix}-occupation-error` : undefined}
        />
        {errors.occupation && <small id={`${prefix}-occupation-error`} className="field-error" role="alert">{errors.occupation}</small>}
      </label>

      <label className="tenant-field">
        <span>عنوان السكن <span className="required-mark" aria-hidden="true">*</span></span>
        <textarea
          value={party.address}
          onChange={(event) => onChange('address', event.target.value)}
          placeholder="المحافظة، المدينة، الشارع، ورقم العقار"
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
        ? 'رقم الهوية يجب أن يحتوي على أرقام فقط.'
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
      Object.entries(activeParties).map(([key, party]) => [key, validateParty(party)]),
    )
    setFieldErrors(nextFieldErrors)
    if (Object.values(nextFieldErrors).some((errors) => Object.values(errors).some(Boolean))) {
      setError('راجعي البيانات الموضحة لكل طرف قبل المتابعة.')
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
      addNotification('تم حفظ بيانات أطراف العقد بنجاح.')
      navigate('/analyze')
    } catch {
      setError('تعذر حفظ البيانات. حاولي مرة أخرى.')
    }
  }

  return (
    <main className="app-page tenant-page" dir="rtl">
      <section className="app-container tenant-container">
        <header className="app-header">
          <button
            type="button"
            className="back-btn"
            onClick={() => navigate('/contract-type')}
            aria-label="رجوع لاختيار نوع العقد"
          >
            ‹
          </button>
          <h1 className="app-title">
            {isRental ? 'بيانات المؤجر والمستأجر' : 'بيانات أطراف العقد'}
          </h1>
        </header>

        <p className="tenant-description">
          {isRental
            ? 'أدخلي بيانات المؤجر والمستأجر المطلوبة لإعداد العقد.'
            : 'أدخلي بيانات طرفي العقد لإعداده.'}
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
                title="بيانات المؤجر"
                party={parties.lessor}
                errors={fieldErrors.lessor}
                prefix="lessor"
                onChange={(field, value) =>
                  updateParty('lessor', field, value)
                }
              />
              <PartyFields
                title="بيانات المستأجر"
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
                title="بيانات الطرف الأول"
                party={parties.partyOne}
                errors={fieldErrors.partyOne}
                prefix="party-one"
                onChange={(field, value) =>
                  updateParty('partyOne', field, value)
                }
              />
              <PartyFields
                title="بيانات الطرف الثاني"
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
            حفظ ومتابعة
          </button>
        </form>
      </section>
    </main>
  )
}

export default TenantInfoPage
