import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useLanguage } from '../LanguageContext'
import { addNotification } from '../Services/notifications'
import './ResultPage.css'

const risks = [
  {
    level: 'مرتفع',
    type: 'high',
    title: 'عدم تحديد حد للمسؤولية',
    description:
      'لا يظهر في العقد سقف واضح لقيمة التعويضات، مما قد يزيد حجم الالتزامات عند حدوث مطالبة.',
    clause: 'بند تحديد المسؤولية',
  },
  {
    level: 'متوسط',
    type: 'medium',
    title: 'ملكية المخرجات غير واضحة',
    description:
      'يحتاج العقد إلى توضيح متى تنتقل ملكية الأعمال والمخرجات إلى العميل.',
    clause: 'بند الملكية الفكرية',
  },
  {
    level: 'متوسط',
    type: 'medium',
    title: 'لا توجد تفاصيل للتأخر في السداد',
    description:
      'لم تُذكر رسوم أو إجراءات واضحة في حال تأخر دفع الفواتير.',
    clause: 'بند الأتعاب والدفع',
  },
]

const clauses = [
  {
    number: '١',
    title: 'مدة العقد وإنهاؤه',
    text: 'مدة أولية ستة أشهر، ويحق لأي طرف إنهاء العقد بإشعار كتابي قبل ٣٠ يومًا.',
    status: 'واضح',
    type: 'safe',
  },
  {
    number: '٢',
    title: 'الأتعاب والدفع',
    text: 'أتعاب شهرية قدرها ٨٬٥٠٠ دولار. لا يوضح العقد الإجراء المتبع عند التأخر في الدفع.',
    status: 'يحتاج مراجعة',
    type: 'medium',
  },
  {
    number: '٣',
    title: 'السرية',
    text: 'يلتزم الطرفان بالحفاظ على سرية المعلومات خلال مدة التعاقد.',
    status: 'واضح',
    type: 'safe',
  },
  {
    number: '٤',
    title: 'الملكية الفكرية',
    text: 'لا يحدد النص بوضوح آلية انتقال ملكية المخرجات بعد سداد المستحقات.',
    status: 'يحتاج مراجعة',
    type: 'medium',
  },
  {
    number: '٥',
    title: 'تحديد المسؤولية',
    text: 'لم يتم العثور على حد أقصى واضح للمسؤولية أو استثناء للأضرار غير المباشرة.',
    status: 'مخاطر مرتفعة',
    type: 'high',
  },
]

const references = [
  {
    title: 'تحديد المسؤولية',
    text: 'مفهوم تعاقدي يوضح حدود المسؤولية والتعويضات المحتملة بين الأطراف.',
  },
  {
    title: 'التنازل عن الملكية الفكرية',
    text: 'يوضح كيفية انتقال حقوق الأعمال والمخرجات إلى الطرف المستفيد.',
  },
  {
    title: 'شروط الدفع والتأخر',
    text: 'تتضمن مواعيد استحقاق الفواتير والإجراءات المرتبطة بالتأخر في السداد.',
  },
]
const englishRisks = [
  { level: 'High', type: 'high', title: 'Liability cap is missing', description: 'The contract does not clearly limit potential compensation, which may increase exposure if a claim is made.', clause: 'Limitation of liability' },
  { level: 'Medium', type: 'medium', title: 'Ownership of deliverables is unclear', description: 'The contract should clarify when ownership of work and deliverables transfers to the client.', clause: 'Intellectual property' },
  { level: 'Medium', type: 'medium', title: 'Late payment terms are missing', description: 'No clear fees or process are specified for late invoice payments.', clause: 'Fees and payment' },
]
const englishClauses = [
  { number: '1', title: 'Term and termination', text: 'The initial term is six months. Either party may terminate with 30 days’ written notice.', status: 'Clear', type: 'safe' },
  { number: '2', title: 'Fees and payment', text: 'The monthly fee is $8,500. The process for late payment is not specified.', status: 'Review needed', type: 'medium' },
  { number: '3', title: 'Confidentiality', text: 'Both parties must keep information confidential during the contract term.', status: 'Clear', type: 'safe' },
  { number: '4', title: 'Intellectual property', text: 'The text does not clearly explain how deliverable ownership transfers after payment.', status: 'Review needed', type: 'medium' },
  { number: '5', title: 'Limitation of liability', text: 'No clear liability cap or exclusion for indirect damages was found.', status: 'High risk', type: 'high' },
]
const englishReferences = [
  { title: 'Limitation of liability', text: 'A contract term that defines potential liability and compensation between the parties.' },
  { title: 'Intellectual property assignment', text: 'Explains how rights to work and deliverables transfer to the receiving party.' },
  { title: 'Payment and late fees', text: 'Covers invoice due dates and steps for late payment.' },
]

function ResultsPage() {
  const { state } = useLocation()
  const { language } = useLanguage()
  const en = language === 'en'
  const fileName = state?.fileName || (en ? 'Contract file' : 'ملف العقد')
  const parsedRiskScore = state?.riskScore == null ? Number.NaN : Number(state.riskScore)
  const riskScore = Number.isFinite(parsedRiskScore)
    ? Math.min(100, Math.max(0, Math.round(parsedRiskScore)))
    : 68
  const riskLevel = riskScore >= 70 ? 'high' : riskScore >= 35 ? 'medium' : 'low'
  const riskColor = riskLevel === 'high' ? '#b84b3f' : riskLevel === 'medium' ? '#d49a35' : '#4d8b61'
  const [displayedRiskScore, setDisplayedRiskScore] = useState(0)
  const visibleRisks = en ? englishRisks : risks
  const visibleClauses = en ? englishClauses : clauses
  const visibleReferences = en ? englishReferences : references
  const riskDistribution = [
    { key: 'high', count: visibleClauses.filter((clause) => clause.type === 'high').length, label: en ? 'High' : 'مرتفع' },
    { key: 'medium', count: visibleClauses.filter((clause) => clause.type === 'medium').length, label: en ? 'Medium' : 'متوسط' },
    { key: 'low', count: visibleClauses.filter((clause) => clause.type === 'safe').length, label: en ? 'Low' : 'منخفض' },
  ]
  const riskTotal = riskDistribution.reduce((sum, item) => sum + item.count, 0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayedRiskScore(riskScore)
      return undefined
    }

    const duration = 900
    const start = performance.now()
    let frameId

    function animate(now) {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      setDisplayedRiskScore(Math.round(riskScore * eased))
      if (progress < 1) frameId = window.requestAnimationFrame(animate)
    }

    frameId = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frameId)
  }, [riskScore])

  useEffect(() => {
    addNotification(en ? `Contract analysis completed for "${fileName}".` : `اكتمل تحليل العقد "${fileName}" بنجاح.`)
  }, [fileName])

  return (
    <main className="analysis-results" dir={en ? 'ltr' : 'rtl'}>
      <header className="results-header">
        <p className="results-eyebrow">LegalLens AI · {en ? 'Analysis results' : 'نتائج التحليل'}</p>
        <h1>{en ? 'Contract analysis summary' : 'ملخص تحليل العقد'}</h1>
        <p>{en ? 'Review the key terms and alerts found in the contract.' : 'راجعي أهم البنود والتنبيهات التي تم رصدها في العقد.'}</p>
      </header>

      <section className="results-file">
        <div className="results-file-icon">PDF</div>
        <div className="results-file-name">
          <strong>{fileName}</strong>
          <span>{en ? 'Consulting services agreement · 12 pages' : 'عقد خدمات استشارية · ١٢ صفحة'}</span>
        </div>
        <span className="results-complete">{en ? 'Analysis complete' : 'اكتمل التحليل'}</span>
      </section>

      <section className="results-top-grid">
        <article className="results-card summary-card">
          <div className="results-card-heading">
            <h2>{en ? 'Summary' : 'الملخص'}</h2>
            <span>{en ? 'Overview' : 'نظرة عامة'}</span>
          </div>

          <p className="summary-text">
            {en ? 'The agreement covers six months of consulting services for a monthly fee. It includes confidentiality and termination terms, while liability, ownership of deliverables, and late payment details need review.' : 'ينظم العقد تقديم خدمات استشارية لمدة ستة أشهر مقابل أتعاب شهرية. يتضمن بنودًا للسرية وإنهاء التعاقد، لكن بعض التفاصيل المتعلقة بالمسؤولية وملكية المخرجات والتأخر في السداد تحتاج إلى مراجعة.'}
          </p>

          <div className="summary-facts">
            <div>
              <strong>{en ? '6 months' : '٦ أشهر'}</strong>
              <span>{en ? 'Contract term' : 'مدة العقد'}</span>
            </div>
            <div>
              <strong>{en ? '$8,500' : '٨٬٥٠٠ $'}</strong>
              <span>{en ? 'Monthly fee' : 'الأتعاب الشهرية'}</span>
            </div>
            <div>
              <strong>{en ? '30 days' : '٣٠ يومًا'}</strong>
              <span>{en ? 'Notice period' : 'مدة الإشعار'}</span>
            </div>
          </div>
        </article>

        <article className="results-card score-card">
          <div className="results-card-heading">
            <h2>{en ? 'Risk level' : 'مستوى المخاطر'}</h2>
            <span className={`risk-label ${riskLevel}`}>
              {riskLevel === 'high' ? (en ? 'High' : 'مرتفع')
                : riskLevel === 'medium' ? (en ? 'Medium' : 'متوسط')
                  : (en ? 'Low' : 'منخفض')}
            </span>
          </div>

          <div className="score-content">
            <div className={`score-circle ${riskLevel}`} role="img" aria-label={en ? `Risk score: ${riskScore} out of 100` : `درجة المخاطر: ${riskScore} من ١٠٠`}>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle className="score-ring-track" cx="50" cy="50" r="42" pathLength="100" />
                <circle className="score-ring-value" cx="50" cy="50" r="42" pathLength="100" style={{ '--risk-ring-offset': 100 - riskScore, '--risk-color': riskColor }} />
              </svg>
              <span>{displayedRiskScore}</span>
            </div>
            <div>
              <strong>{riskLevel === 'high' ? (en ? 'High risk — review before signing' : 'خطورة مرتفعة — راجعيه قبل التوقيع')
                : riskLevel === 'medium' ? (en ? 'Review recommended' : 'يحتاج إلى مراجعة')
                  : (en ? 'No major risks flagged' : 'لم تظهر مخاطر رئيسية')}</strong>
              <p>{riskLevel === 'high' ? (en ? 'This contract includes points that need careful review.' : 'يحتوي العقد على نقاط تستدعي مراجعة دقيقة.')
                : riskLevel === 'medium' ? (en ? 'Some terms need attention before signing.' : 'بعض البنود تحتاج إلى الانتباه قبل التوقيع.')
                  : (en ? 'The overall risk score is low.' : 'مستوى المخاطر العام منخفض.')}</p>
            </div>
          </div>

          <div className="score-legend">
            <span>
              <i className="dot high-dot" /> {en ? 'High: 1' : 'مرتفع: ١'}
            </span>
            <span>
              <i className="dot medium-dot" /> {en ? 'Medium: 2' : 'متوسط: ٢'}
            </span>
          </div>

          <div className="risk-distribution" role="img" aria-label={en ? 'Risk alert distribution' : 'توزيع مستويات المخاطر'}>
            <div className="risk-distribution-heading">
              <strong>{en ? 'Clause risk distribution' : 'توزيع مخاطر البنود'}</strong>
              <span>{riskTotal} {en ? 'items' : 'بنود'}</span>
            </div>
            <div className="risk-distribution-bar" aria-hidden="true">
              {riskDistribution.map((item) => (
                <span
                  key={item.key}
                  className={`risk-distribution-segment ${item.key}`}
                  style={{ width: `${riskTotal ? (item.count / riskTotal) * 100 : 0}%` }}
                />
              ))}
            </div>
            <div className="risk-distribution-legend">
              {riskDistribution.map((item) => (
                <span key={item.key}>
                  <i className={`dot ${item.key}-dot`} />{item.label}: {item.count}
                </span>
              ))}
            </div>
          </div>
        </article>
      </section>

      <section className="results-card risks-section">
        <div className="results-card-heading">
          <h2>{en ? 'Risk alerts' : 'بطاقات المخاطر'}</h2>
          <span>{en ? '3 points to review' : '٣ نقاط للمراجعة'}</span>
        </div>

        <div className="risk-list">
          {visibleRisks.map((risk) => (
            <article className={`risk-item ${risk.type}`} key={risk.title}>
              <span className={`risk-badge ${risk.type}`}>{risk.level}</span>
              <div>
                <h3>{risk.title}</h3>
                <p>{risk.description}</p>
                <small>{risk.clause}</small>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="results-card clauses-section">
        <div className="results-card-heading">
          <h2>{en ? 'Key clauses' : 'البنود الرئيسية'}</h2>
          <span>{visibleClauses.length} {en ? 'clauses' : 'بنود'}</span>
        </div>

        <div className="clause-list">
          {visibleClauses.map((clause) => (
            <article className="clause-item" key={clause.number}>
              <span className="clause-number">{clause.number}</span>
              <div className="clause-content">
                <h3>{clause.title}</h3>
                <p>{clause.text}</p>
              </div>
              <span className={`clause-status ${clause.type}`}>
                {clause.status}
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className="results-card references-section">
        <div className="results-card-heading">
          <h2>{en ? 'Legal references and concepts' : 'مراجع ومفاهيم قانونية'}</h2>
          <span>{en ? 'For reference' : 'للاسترشاد'}</span>
        </div>

        <div className="reference-list">
          {visibleReferences.map((reference) => (
            <article className="reference-item" key={reference.title}>
              <span className="reference-icon">§</span>
              <div>
                <h3>{reference.title}</h3>
                <p>{reference.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <p className="results-disclaimer">
        {en ? 'These results are for guidance and are not legal advice. Consult a qualified lawyer. The displayed data is a sample and may be replaced by backend results.' : 'هذه النتائج استرشادية ولا تُعد استشارة قانونية. يُرجى مراجعة محامٍ مختص، كما أن البيانات المعروضة تجريبية ويمكن استبدالها بنتيجة الـBackend.'}
      </p>
    </main>
  )
}

export default ResultsPage
