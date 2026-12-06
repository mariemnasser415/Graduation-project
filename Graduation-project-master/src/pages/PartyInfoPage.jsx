import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { addNotification } from '../Services/notifications'
import { normalizeDigits, validateParty } from '../Services/validators'
import './Common.css'
import './TenantInfoPage.css'

const roles = {
  residential: ['المؤجر', 'المستأجر'],
  commercial: ['المؤجر', 'المستأجر'],
  furnished: ['المؤجر', 'المستأجر'],
  sale: ['البائع', 'المشتري'],
  employment: ['صاحب العمل', 'الموظف'],
  services: ['مقدم الخدمة', 'العميل'],
  partnership: ['الشريك الأول', 'الشريك الثاني'],
  confidentiality: ['الطرف المفصح', 'الطرف المستلم'],
  other: ['الطرف الأول', 'الطرف الثاني'],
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

  const isFirst = step === 'first'
  const isSecond = step === 'second'

  const [form, setForm] = useState(emptyParty)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const contractType = localStorage.getItem('contractType') || 'other'
  const roleNames = roles[contractType] || roles.other
  const role = isFirst ? roleNames[0] : roleNames[1]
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
          ? 'رقم الهوية يجب أن يحتوي على أرقام فقط.'
          : '',
    }))
  }
  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const currentParty = {
      ...form,
      fullName: form.fullName.trim(),
      identityNumber: normalizeDigits(form.identityNumber).trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
    }

    const validationErrors = validateParty(currentParty)

    // رقم الهوية لازم يكون 14 رقمًا بالضبط، مهما كان نوع إثبات الهوية.
    validationErrors.identityNumber = /^\d{14}$/.test(currentParty.identityNumber)
      ? ''
      : 'رقم الهوية يجب أن يتكوّن من 14 رقمًا بالضبط.'

    setFieldErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) {
      setError('راجعي البيانات الموضحة قبل المتابعة.')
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
          setError('رقم الهوية مطابق للطرف الأول. أدخلي رقم هوية مختلفًا.')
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

      addNotification('تم حفظ بيانات طرفي العقد بنجاح.')
      navigate('/contract-clauses')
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
            onClick={() =>
              navigate(isFirst ? '/contract-type' : '/party-info/first')
            }
            aria-label="رجوع"
          >
            ‹
          </button>

          <h1 className="app-title">بيانات {role}</h1>
        </header>

        <p className="tenant-description">
          {isFirst
            ? `أدخلي بيانات ${role} للبدء، ثم انتقلي للطرف الآخر.`
            : `أدخلي بيانات ${role} لإكمال أطراف العقد.`}
        </p>

        <form className="card tenant-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <label className="tenant-field">
            الاسم بالكامل
            <input
              type="text"
              value={form.fullName}
              onChange={(event) => update('fullName', event.target.value)}
              placeholder="الاسم كما يظهر في الهوية"
              autoComplete="name"
              required
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={
                fieldErrors.fullName ? `${fieldKey}-fullName-error` : undefined
              }
            />
            {fieldErrors.fullName && (
              <small
                id={`${fieldKey}-fullName-error`}
                className="field-error"
                role="alert"
              >
                {fieldErrors.fullName}
              </small>
            )}
          </label>
          <label className="tenant-field">
            رقم الهوية (14 رقمًا)
            <input
              type="text"
              maxLength={14}
              value={form.identityNumber}
              onChange={(event) => update('identityNumber', normalizeDigits(event.target.value))}
              required
              aria-invalid={Boolean(fieldErrors.identityNumber)}
              aria-describedby={
                fieldErrors.identityNumber
                  ? `${fieldKey}-identityNumber-error`
                  : undefined
              }
            />
            {fieldErrors.identityNumber && (
              <small
                id={`${fieldKey}-identityNumber-error`}
                className="field-error"
                role="alert"
              >
                {fieldErrors.identityNumber}
              </small>
            )}
          </label>

          <label className="tenant-field">
            رقم الهاتف
            <input
              type="tel"
              dir="ltr"
              value={form.phone}
              onChange={(event) => update('phone', event.target.value)}
              placeholder="01xxxxxxxxx"
              autoComplete="tel"
              required
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={
                fieldErrors.phone ? `${fieldKey}-phone-error` : undefined
              }
            />
            {fieldErrors.phone && (
              <small
                id={`${fieldKey}-phone-error`}
                className="field-error"
                role="alert"
              >
                {fieldErrors.phone}
              </small>
            )}
          </label>

          <label className="tenant-field">
            البريد الإلكتروني
            <input
              type="email"
              dir="ltr"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? `${fieldKey}-email-error` : undefined
              }
            />
            {fieldErrors.email && (
              <small
                id={`${fieldKey}-email-error`}
                className="field-error"
                role="alert"
              >
                {fieldErrors.email}
              </small>
            )}
          </label>

          <label className="tenant-field">
            العنوان
            <textarea
              value={form.address}
              onChange={(event) => update('address', event.target.value)}
              rows={3}
              autoComplete="street-address"
              required
              aria-invalid={Boolean(fieldErrors.address)}
              aria-describedby={
                fieldErrors.address ? `${fieldKey}-address-error` : undefined
              }
            />
            {fieldErrors.address && (
              <small
                id={`${fieldKey}-address-error`}
                className="field-error"
                role="alert"
              >
                {fieldErrors.address}
              </small>
            )}
          </label>

          <button className="btn btn-primary" type="submit">
            {isFirst ? 'التالي: بيانات الطرف الثاني' : 'حفظ ومتابعة'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default PartyInfoPage