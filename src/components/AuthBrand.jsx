import { useLanguage } from '../LanguageContext'
import './AuthBrand.css'

function AuthBrand() {
  const { language } = useLanguage()
  const en = language === 'en'

  return (
    <div className="auth-brand">
      <img src="/legallens-logo.png" alt="LegalLens" />
      <p>{en ? 'Clearer contracts. Smarter choices.' : 'عقود أوضح.. وقرارات أذكى'}</p>
    </div>
  )
}

export default AuthBrand
