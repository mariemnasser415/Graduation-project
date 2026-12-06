
import { useNavigate } from 'react-router-dom';
import './CreatedDonePage.css';

function CreatedDonePage() {
  const navigate = useNavigate();

  return (
    <div className="contract-created-page" dir="rtl">
      <div className="success-card">
        <div className="success-icon">✓</div>

        <h1>تم إنشاء العقد بنجاح</h1>

        <p>
          تم حفظ بيانات أطراف العقد وبنوده بنجاح.
          يمكنك الآن مراجعة العقد ومعاينة جميع تفاصيله.
        </p>

        <button
          className="contract-primary-btn"
          onClick={() => navigate('/contract-preview')}
        >
          معاينة العقد
        </button>

        <button
          className="contract-secondary-btn"
          onClick={() => navigate('/dashboard')}
        >
          العودة إلى الصفحة الرئيسية
        </button>
      </div>
    </div>
  );
}

export default CreatedDonePage;
