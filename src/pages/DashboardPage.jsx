import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/Card'
import SkeletonLoader from '../components/SkeletonLoader'
import { useLanguage } from '../LanguageContext'
import './DashboardPage.css'

// بيانات تجريبية لحد ما الـ Backend يجهز
const recentContracts = [
  { id: 1, title: 'عقد إيجار شقة', status: 'تم التحليل', risk: 20 },
]

function CountUpValue({ value, suffix = '' }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCurrent(value)
      return undefined
    }

    const duration = 720
    let frameId
    const start = performance.now()

    function animate(now) {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      setCurrent(Math.round(value * eased))
      if (progress < 1) frameId = window.requestAnimationFrame(animate)
    }

    frameId = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frameId)
  }, [value])

  return <>{current}{suffix}</>
}

function DashboardPage() {
  const { language } = useLanguage()
  const en = language === 'en'
  const dashboardRef = useRef(null)
  const [recentLoading, setRecentLoading] = useState(true)

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setRecentLoading(false), 420)
    return () => window.clearTimeout(timeoutId)
  }, [])

  useEffect(() => {
    const root = dashboardRef.current
    if (!root || !('IntersectionObserver' in window)) return undefined

    const revealItems = root.querySelectorAll('.dashboard-header, .action-card, .section-head, .dashboard-stat, .dashboard .card')
    revealItems.forEach((item, index) => {
      item.classList.add('scroll-reveal')
      item.style.setProperty('--reveal-delay', `${Math.min(index * 70, 280)}ms`)
    })

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' })

    revealItems.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="dashboard" dir={en ? 'ltr' : 'rtl'} ref={dashboardRef}>
      <header className="dashboard-header">
        <span className="dashboard-eyebrow">{en ? 'YOUR LEGAL WORKSPACE' : 'مساحتك القانونية'}</span>
        <h2>{en ? 'Welcome' : 'مرحباً بك'}</h2>
        <p>{en ? 'What would you like to do today?' : 'ماذا تريد أن تفعل اليوم؟'}</p>
        <div className="dashboard-illustration" aria-hidden="true">
          <svg viewBox="0 0 200 160" fill="none">
            <circle className="illustration-orbit" cx="112" cy="79" r="68" />
            <circle className="illustration-orbit-inner" cx="112" cy="79" r="55" />
            <path d="M112 26v91M82 49h60M91 49l-21 37m21-37 21 37m9-37 21 37m-21-37 21 37" />
            <path d="M59 86h64c-3 18-14 27-32 27S62 104 59 86Zm64 0h64c-3 18-14 27-32 27s-29-9-32-27Z" />
            <path d="M97 117h30m-25 0-12 15h54l-12-15m-39 15h48" />
            <circle cx="112" cy="25" r="5" />
            <path className="illustration-spark" d="M37 47v10m-5-5h10m117 53v8m-4-4h8" />
          </svg>
        </div>
      </header>

      <section className="dashboard-stats" aria-label={en ? 'Contract statistics' : 'إحصائيات العقود'}>
        {[
          { key: 'contracts', value: recentContracts.length, label: en ? 'Contracts' : 'العقود', icon: '▤' },
          { key: 'analyzed', value: recentContracts.filter((contract) => contract.status === 'تم التحليل').length, label: en ? 'Analyzed' : 'تم تحليلها', icon: '✓' },
          { key: 'risk', value: recentContracts.length ? Math.round(recentContracts.reduce((sum, contract) => sum + contract.risk, 0) / recentContracts.length) : 0, suffix: '%', label: en ? 'Average risk' : 'متوسط المخاطر', icon: '◔' },
        ].map((stat) => (
          <article className="dashboard-stat" key={stat.key}>
            <span className="dashboard-stat-icon" aria-hidden="true">{stat.icon}</span>
            <div>
              <strong><CountUpValue value={stat.value} suffix={stat.suffix} /></strong>
              <span>{stat.label}</span>
            </div>
          </article>
        ))}
      </section>

      <div className="actions">
        <Link to="/analyze" className="action-card action-primary">
          <span className="action-kicker">{en ? 'REVIEW A DOCUMENT' : 'مراجعة مستند'}</span>
          <h3>{en ? 'Upload and analyze a contract' : 'رفع عقد وتحليله'}</h3>
          <p>{en ? 'Find risky and unfair terms in seconds' : 'اكتشف البنود الخطرة وغير العادلة في ثوانٍ'}</p>
          <span className="action-arrow" aria-hidden="true">↗</span>
        </Link>

        <Link to="/contract-type" className="action-card">
          <span className="action-kicker">{en ? 'START FROM A TEMPLATE' : 'ابدأ بنموذج جاهز'}</span>
          <h3>{en ? 'Create a contract' : 'إنشاء عقد'}</h3>
          <p>{en ? 'Create a property, apartment, or furnished rental in a few steps' : 'إيجار عقار أو شقة أو مفروش بخطوات بسيطة'}</p>
          <span className="action-arrow" aria-hidden="true">↗</span>
        </Link>
      </div>

      <section>
        <div className="section-head">
          <h3>{en ? 'Recent contracts' : 'آخر العقود'}</h3>
          <Link to="/history">{en ? 'View all' : 'عرض الكل'}</Link>
        </div>

        {recentLoading ? (
          <SkeletonLoader variant="card" rows={1} label={en ? 'Loading recent contracts' : 'جارٍ تحميل العقود الأخيرة'} />
        ) : recentContracts.map((contract) => (
          <Card key={contract.id}>
            <div className="contract-row">
              <div>
                <strong>{en ? 'Apartment lease' : contract.title}</strong>
                <p className="muted">{en ? 'Analyzed' : contract.status}</p>
              </div>

              <span className="risk-badge">
                {en ? `Risk ${contract.risk}/100` : `خطورة ${contract.risk}/100`}
              </span>
            </div>
          </Card>
        ))}
      </section>
    </div>
  )
}

export default DashboardPage
