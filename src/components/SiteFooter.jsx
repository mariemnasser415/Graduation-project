import { useLanguage } from '../LanguageContext'
import './SiteFooter.css'

function SiteFooter() {
  const { language } = useLanguage()
  const en = language === 'en'

  return (
    <footer className="site-footer" dir={en ? 'ltr' : 'rtl'}>
      <div className="site-footer-inner">
        <div className="site-footer-brand-group">
          <span className="site-footer-mark" aria-hidden="true">LL</span>
          <div className="site-footer-copy">
            <strong className="site-footer-brand">LegalLens</strong>
            <span>{en ? 'Clearer contracts. Smarter choices.' : 'عقود أوضح.. وقرارات أذكى'}</span>
          </div>
        </div>
        <span className="site-footer-copyright">
          © {new Date().getFullYear()} {en ? 'All rights reserved' : 'جميع الحقوق محفوظة'}
        </span>
      </div>
    </footer>
  )
}

export default SiteFooter
