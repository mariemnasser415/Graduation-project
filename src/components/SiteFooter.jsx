import { useLanguage } from '../LanguageContext'
import './SiteFooter.css'

function SiteFooter() {
  const { language } = useLanguage()
  const en = language === 'en'

  return (
    <footer className="site-footer" dir={en ? 'ltr' : 'rtl'}>
      <div className="site-footer-inner">
        <strong className="site-footer-brand">LegalLens AI</strong>
        <p>{en ? 'Clearer contracts. Smarter choices.' : 'عقود أوضح.. وقرارات أذكى'}</p>
        <span>© {new Date().getFullYear()} LegalLens AI · {en ? 'All rights reserved' : 'جميع الحقوق محفوظة'}</span>
      </div>
    </footer>
  )
}

export default SiteFooter
