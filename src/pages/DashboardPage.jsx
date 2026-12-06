import { Link } from 'react-router-dom'
import Card from '../components/Card'
import { useLanguage } from '../LanguageContext'
import './DashboardPage.css'

// بيانات تجريبية لحد ما الـ Backend يجهز
const recentContracts = [
  { id: 1, title: 'عقد إيجار شقة', status: 'تم التحليل', risk: 20 },
]

function DashboardPage() {
  const { language } = useLanguage()
  const en = language === 'en'
  return (
    <div className="dashboard" dir={en ? 'ltr' : 'rtl'}>
      <header className="dashboard-header">
        <h2>{en ? 'Welcome' : 'مرحباً بك'}</h2>
        <p>{en ? 'What would you like to do today?' : 'ماذا تريد أن تفعل اليوم؟'}</p>
      </header>

      <div className="actions">
        <Link to="/analyze" className="action-card action-primary">
          <h3>{en ? 'Upload and analyze a contract' : 'رفع عقد وتحليله'}</h3>
          <p>{en ? 'Find risky and unfair terms in seconds' : 'اكتشف البنود الخطرة وغير العادلة في ثوانٍ'}</p>
        </Link>

        <Link to="/contract-type" className="action-card">
          <h3>{en ? 'Create a contract' : 'إنشاء عقد'}</h3>
          <p>{en ? 'Create a property, apartment, or furnished rental in a few steps' : 'إيجار عقار أو شقة أو مفروش بخطوات بسيطة'}</p>
        </Link>
      </div>

      <section>
        <div className="section-head">
          <h3>{en ? 'Recent contracts' : 'آخر العقود'}</h3>
          <Link to="/history">{en ? 'View all' : 'عرض الكل'}</Link>
        </div>

        {recentContracts.map((contract) => (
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
