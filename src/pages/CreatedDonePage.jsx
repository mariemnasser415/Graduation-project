
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../LanguageContext';
import './CreatedDonePage.css';

function CreatedDonePage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isEnglish = language === 'en';

  return (
    <div className="contract-created-page" dir={isEnglish ? 'ltr' : 'rtl'}>
      <div className="success-card">
        <div className="success-icon">✓</div>

        <h1>{isEnglish ? 'Contract created successfully' : 'تم إنشاء العقد بنجاح'}</h1>

        <p>
          {isEnglish
            ? 'The contract parties and terms have been saved. You can now review the contract and preview its details.'
            : 'تم حفظ بيانات أطراف العقد وبنوده بنجاح. يمكنك الآن مراجعة العقد ومعاينة جميع تفاصيله.'}
        </p>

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
