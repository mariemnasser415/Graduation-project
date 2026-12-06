import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../LanguageContext'
import ContractProgress from '../components/ContractProgress'
import './Common.css'
import './TenantInfoPage.css'
import './ContractTypePage.css'

const contractTypes = [
  { value: 'residential', label: 'residentialLease', icon: 'home' },
  { value: 'commercial', label: 'commercialLease', icon: 'building' },
  { value: 'furnished', label: 'furnishedLease', icon: 'sofa' },
  { value: 'sale', label: 'saleContract', icon: 'tag' },
  { value: 'employment', label: 'employmentContract', icon: 'briefcase' },
  { value: 'services', label: 'servicesContract', icon: 'tools' },
  { value: 'partnership', label: 'partnershipContract', icon: 'people' },
  { value: 'confidentiality', label: 'confidentialityAgreement', icon: 'lock' },
  { value: 'other', label: 'other', icon: 'plus' },
]

function ContractTypeIcon({ name }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const paths = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-7h6v7"/></>,
    building: <><path d="M4 21V4h11v17M15 9h5v12M8 8h3m-3 4h3m-3 4h3m7-3h1m-1 4h1M2 21h20"/></>,
    sofa: <><path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 12a2 2 0 0 1 2 2v4h14v-4a2 2 0 1 1 2 2v4H3v-4a2 2 0 0 1 0-4Z"/><path d="M6 18v2m12-2v2"/></>,
    tag: <><path d="M20 13 11 22 2 13V3h10l8 10Z"/><circle cx="7" cy="8" r="1"/></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18m-11 0v2h4v-2"/></>,
    tools: <><path d="m14 7 3-3 3 3-3 3m-3-3 6 6-8 8-6-6 8-8ZM4 4l5 5m-6 0 6-6m-5 7 6 6"/></>,
    people: <><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20v-2a6 6 0 0 1 12 0v2Zm13-6a5 5 0 0 1 5 5v1h-4"/></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></>,
    plus: <><circle cx="12" cy="12" r="9"/><path d="M12 8v8m-4-4h8"/></>,
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>{paths[name]}</svg>
}

function ContractTypePage() {
  const navigate = useNavigate()
  const { language, t } = useLanguage()

  const [contractType, setContractType] = useState(
    () => localStorage.getItem('contractType') || '',
  )
  const [otherContractType, setOtherContractType] = useState(
    () => localStorage.getItem('otherContractType') || '',
  )
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!contractType) {
      setError(t('chooseContractType'))
      return
    }

    if (contractType === 'other' && !otherContractType.trim()) {
      setError(t('enterContractType'))
      return
    }

    localStorage.setItem('contractType', contractType)
    localStorage.setItem(
      'otherContractType',
      contractType === 'other' ? otherContractType.trim() : '',
    )

    navigate('/party-info/first')
  }

  return (
    <main className="app-page tenant-page" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <section className="app-container tenant-container">
        <header className="app-header">
          <button
            type="button"
            className="back-btn"
            onClick={() => navigate(-1)}
            aria-label={t('back')}
          >
            ‹
          </button>

          <h1 className="app-title">{t('contractTypeTitle')}</h1>
        </header>

        <ContractProgress currentStep={1} />

        <p className="tenant-description">
          {t('contractTypeDesc')}
        </p>

        <form className="card tenant-form" onSubmit={handleSubmit} noValidate>
          <fieldset className="contract-type-fieldset">
            <legend>{t('contractTypeLabel')}</legend>
            <div className="contract-type-grid">
              {contractTypes.map((type) => (
                <button
                  key={type.value}
                  className={`contract-type-option${contractType === type.value ? ' is-selected' : ''}`}
                  type="button"
                  aria-pressed={contractType === type.value}
                  onClick={() => {
                    setContractType(type.value)
                    setError('')
                  }}
                >
                  <ContractTypeIcon name={type.icon} />
                  <span>{t(type.label)}</span>
                  {contractType === type.value && <span className="contract-type-check" aria-hidden="true">✓</span>}
                </button>
              ))}
            </div>
          </fieldset>

          {contractType === 'other' && (
            <label className="tenant-field" htmlFor="otherContractType">
              {t('otherContractType')}
              <input
                id="otherContractType"
                type="text"
                value={otherContractType}
                onChange={(event) => {
                  setOtherContractType(event.target.value)
                  setError('')
                }}
                placeholder={t('otherContractTypePh')}
                required
              />
            </label>
          )}

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}

          <button className="btn btn-primary" type="submit">
            {t('continueFirstParty')}
          </button>
        </form>
      </section>
    </main>
  )
}

export default ContractTypePage
