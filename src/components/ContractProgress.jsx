import { useLanguage } from '../LanguageContext'
import './ContractProgress.css'

const steps = [
  { ar: 'نوع العقد', en: 'Contract type' },
  { ar: 'الأطراف', en: 'Parties' },
  { ar: 'البنود', en: 'Terms' },
  { ar: 'المعاينة', en: 'Preview' },
]

function ContractProgress({ currentStep }) {
  const { language } = useLanguage()
  const en = language === 'en'

  return (
    <ol className="contract-progress" aria-label={en ? 'Contract creation progress' : 'تقدم إنشاء العقد'}>
      {steps.map((step, index) => {
        const stepNumber = index + 1
        const isComplete = stepNumber < currentStep
        const isCurrent = stepNumber === currentStep

        return (
          <li
            key={stepNumber}
            className={`contract-progress-step${isComplete ? ' is-complete' : ''}${isCurrent ? ' is-current' : ''}`}
            aria-current={isCurrent ? 'step' : undefined}
          >
            <span className="contract-progress-number" aria-hidden="true">
              {isComplete ? '✓' : stepNumber}
            </span>
            <span className="contract-progress-label">{en ? step.en : step.ar}</span>
          </li>
        )
      })}
    </ol>
  )
}

export default ContractProgress
