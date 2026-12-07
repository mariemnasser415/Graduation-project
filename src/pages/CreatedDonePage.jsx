
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../LanguageContext';
import ContractProgress from '../components/ContractProgress';
import './CreatedDonePage.css';

function CreatedDonePage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isEnglish = language === 'en';

  return (
    <div className="contract-created-page" dir={isEnglish ? 'ltr' : 'rtl'}>
      <div className="success-card">
        <ContractProgress currentStep={3} />
        <div className="success-icon">✓</div>

        <h1>{isEnglish ? 'Contract details saved' : 'تم حفظ بيانات العقد'}</h1>

        <p>
          {isEnglish
            ? 'The contract type and party details have been saved. You can now review the contract preview.'
            : 'تم حفظ نوع العقد وبيانات الأطراف. يمكنك الآن مراجعة معاينة العقد.'}
        </p>

        <ol className="contract-timeline" aria-label={isEnglish ? 'Contract creation timeline' : 'مراحل إنشاء العقد'}>
          {[
            isEnglish ? 'Contract type selected' : 'تم اختيار نوع العقد',
            isEnglish ? 'Party details saved' : 'حُفظت بيانات الأطراف',
            isEnglish ? 'Contract ready to preview' : 'العقد جاهز للمعاينة',
          ].map((step, index) => (
            <li className="contract-timeline-step" key={step} style={{ '--timeline-delay': `${index * 100}ms` }}>
              <span className="contract-timeline-dot" aria-hidden="true">✓</span>
              <strong>{step}</strong>
            </li>
          ))}
        </ol>

        <button
          className="contract-primary-btn"
          onClick={() => navigate('/contract-preview')}
        >
          {isEnglish ? 'Preview contract' : 'معاينة العقد'}
        </button>

        <button
          className="contract-secondary-btn"
          onClick={() => navigate('/dashboard')}
        >
          {isEnglish ? 'Return to home' : 'العودة إلى الصفحة الرئيسية'}
        </button>
      </div>
    </div>
  );
}

export default CreatedDonePage;
