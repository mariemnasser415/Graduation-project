import { useLanguage } from '../LanguageContext'
import './SiteFooter.css'

function SiteFooter() {
  const { language } = useLanguage()
  const en = language === 'en'

  return (
    <footer className="site-footer" dir={en ? 'ltr' : 'rtl'}>
      <div className="site-footer-inner">
        <strong className="site-footer-brand">LegalLens AI</strong>
        <span>© {new Date().getFullYear()} · {en ? 'All rights reserved' : 'جميع الحقوق محفوظة'}</span>
      </div>
    </footer>
  )
}

export default SiteFooter
