import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../LanguageContext'
import './Common.css'
import './TenantInfoPage.css'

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

        <p className="tenant-description">
          {t('contractTypeDesc')}
        </p>

        <form className="card tenant-form" onSubmit={handleSubmit} noValidate>
          <label className="tenant-field" htmlFor="contractType">
            {t('contractTypeLabel')}
            <select
              id="contractType"
              value={contractType}
              onChange={(event) => {
                setContractType(event.target.value)
                setError('')
              }}
              required
            >
              <option value="">{t('contractTypePlaceholder')}</option>
              <option value="residential">{t('residentialLease')}</option>
              <option value="commercial">{t('commercialLease')}</option>
              <option value="furnished">{t('furnishedLease')}</option>
              <option value="sale">{t('saleContract')}</option>
              <option value="employment">{t('employmentContract')}</option>
              <option value="services">{t('servicesContract')}</option>
              <option value="partnership">{t('partnershipContract')}</option>
              <option value="confidentiality">{t('confidentialityAgreement')}</option>
              <option value="other">{t('other')}</option>
            </select>
          </label>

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
