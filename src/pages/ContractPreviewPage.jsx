
import { useNavigate } from 'react-router-dom';
import './ContractPreviewPage.css';

const contractNames = {
  residential: 'عقد إيجار سكني',
  commercial: 'عقد إيجار تجاري',
  furnished: 'عقد إيجار مفروش',
  sale: 'عقد بيع',
  employment: 'عقد عمل',
  services: 'عقد تقديم خدمات',
  partnership: 'عقد شراكة',
  confidentiality: 'اتفاقية سرية',
  other: 'عقد آخر',
};

const partyFieldLabels = {
  fullName: 'الاسم بالكامل',
  identityNumber: 'رقم الهوية',
  phone: 'رقم الهاتف',
  email: 'البريد الإلكتروني',
  address: 'العنوان',
};

// أسماء البنود المعروفة، ولو ظهر حقل جديد هنحوّل اسمه تلقائيًا لعنوان مقروء.

const fieldLabels = {
  // الإيجار السكني والتجاري والمفروش
  propertyAddress: 'عنوان العقار بالتفصيل',
  propertyDescription: 'وصف العقار ومساحته ومكوناته',
  propertyPurpose: 'الغرض من استخدام العقار',
  startDate: 'تاريخ بداية العقد',
  endDate: 'تاريخ نهاية العقد',
  rentAmount: 'قيمة الإيجار',
  rentFrequency: 'دورية دفع الإيجار',
  paymentMethod: 'طريقة السداد',
  securityDeposit: 'مبلغ التأمين',
  maintenance: 'الصيانة والإصلاحات',
  utilities: 'فواتير المرافق',
  rentIncrease: 'الزيادة الإيجارية',
  renewalTerms: 'شروط التجديد',
  terminationTerms: 'شروط الإنهاء',
  subletting: 'التأجير من الباطن',
  commercialActivity: 'النشاط التجاري',
  licensesResponsibility: 'مسؤولية التراخيص',
  modifications: 'شروط التعديلات والتجهيزات',
  furnitureList: 'قائمة الأثاث والأجهزة والمنقولات',
  handoverCondition: 'حالة الوحدة والأثاث عند التسليم',
  damageTerms: 'التعامل مع التلف أو الفقد',

  // عقد البيع
  itemDescription: 'وصف المبيع بالتفصيل',
  ownershipDocuments: 'مستندات الملكية',
  itemCondition: 'حالة المبيع',
  saleLocation: 'مكان وجود المبيع',
  salePrice: 'ثمن البيع',
  paymentDetails: 'تفاصيل الدفعات ومواعيدها',
  deliveryDate: 'تاريخ التسليم',
  deliveryTerms: 'شروط ومكان التسليم',
  sellerObligations: 'التزامات البائع',
  buyerObligations: 'التزامات المشتري',
  expenses: 'المصروفات والرسوم',
  warranties: 'الضمانات',

  // عقد العمل
  jobTitle: 'المسمى الوظيفي',
  jobDescription: 'وصف المهام والمسؤوليات',
  workplace: 'مكان العمل',
  contractDuration: 'مدة العقد',
  salary: 'الأجر المتفق عليه',
  salaryFrequency: 'دورية صرف الأجر',
  workHours: 'ساعات ومواعيد العمل',
  weeklyRest: 'الراحة الأسبوعية',
  workLeave: 'الإجازات والمزايا',
  employerObligations: 'التزامات صاحب العمل',
  employeeObligations: 'التزامات العامل',
  confidentiality: 'المحافظة على أسرار العمل',

  // عقد تقديم الخدمات
  serviceDescription: 'وصف الخدمة المطلوبة',
  serviceDeliverables: 'المخرجات المطلوب تسليمها',
  executionLocation: 'مكان تنفيذ الخدمة',
  serviceFee: 'قيمة المقابل المالي',
  deliveryStages: 'مراحل التنفيذ والتسليم',
  acceptanceCriteria: 'معايير قبول الخدمة',
  providerObligations: 'التزامات مقدم الخدمة',
  clientObligations: 'التزامات العميل',
  modificationTerms: 'شروط التعديل وإعادة التنفيذ',

  // عقد الشراكة
  partnershipPurpose: 'غرض ونشاط الشراكة',
  partnershipLocation: 'مقر أو مكان ممارسة النشاط',
  partnershipDuration: 'مدة الشراكة',
  capital: 'رأس المال',
  firstPartnerContribution: 'مساهمة الشريك الأول',
  secondPartnerContribution: 'مساهمة الشريك الثاني',
  profitDistribution: 'توزيع الأرباح',
  lossDistribution: 'تحمل الخسائر',
  management: 'الإدارة والصلاحيات',
  decisionMaking: 'اتخاذ القرارات',
  accounting: 'الحسابات ومراجعة الإيرادات والمصروفات',
  withdrawalTerms: 'شروط الانسحاب أو التنازل',
  disputeResolution: 'تسوية الخلافات',

  // اتفاقية السرية
  confidentialInformation: 'المعلومات السرية',
  disclosurePurpose: 'الغرض من الإفصاح',
  permittedPersons: 'الأشخاص المسموح لهم بالاطلاع',
  excludedInformation: 'المعلومات المستثناة من السرية',
  confidentialityDuration: 'مدة الالتزام بالسرية',
  usageRestrictions: 'قيود استخدام المعلومات',
  securityMeasures: 'إجراءات حماية المعلومات',
  returnInformation: 'إعادة أو إتلاف المعلومات',
  breachTerms: 'الإجراءات عند الإخلال',

  // عقد اتفاق آخر
  agreementSubject: 'موضوع العقد',
  agreementDescription: 'تفاصيل الاتفاق',
  financialValue: 'القيمة المالية',
  firstPartyObligations: 'التزامات الطرف الأول',
  secondPartyObligations: 'التزامات الطرف الثاني',

  // شروط إضافية
  additionalTerms: 'شروط إضافية',
};

const excludedKeys = ['contractType', 'contractName', 'savedAt'];

function formatLabel(key) {
  if (fieldLabels[key]) return fieldLabels[key];

  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (char) => char.toUpperCase());
}

function formatValue(value) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  if (typeof value === 'boolean') {
    return value ? 'نعم' : 'لا';
  }

  if (Array.isArray(value)) {
    return value.join('، ');
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
}

function PartySection({ title, party }) {
  if (!party) return null;

  return (
    <section className="preview-section">
      <h2>{title}</h2>

      <div className="preview-fields-grid">
        {Object.entries(party).map(([key, value]) => (
          <div className="preview-field" key={key}>
            <span>{partyFieldLabels[key] || formatLabel(key)}</span>
            <p>{formatValue(value)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ContractPreviewPage() {
  const navigate = useNavigate();

  let parties = {};
  let clauses = {};

  try {
    parties = JSON.parse(localStorage.getItem('contractParties') || '{}');
    clauses = JSON.parse(localStorage.getItem('contractClauses') || '{}');
  } catch (error) {
    console.error('Error reading contract data:', error);
  }

  const contractType =
    clauses.contractType ||
    parties.contractType ||
    localStorage.getItem('contractType') ||
    'other';

  const contractName =
    clauses.contractName ||
    (contractType === 'other'
      ? localStorage.getItem('otherContractType')
      : contractNames[contractType]) ||
    'عقد';

  const clauseEntries = Object.entries(clauses).filter(
    ([key, value]) =>
      !excludedKeys.includes(key) &&
      value !== '' &&
      value !== null &&
      value !== undefined
  );

  const hasContractData =
    Object.keys(parties).length > 0 || clauseEntries.length > 0;

  return (
    <div className="contract-preview-page" dir="rtl">
      <div className="preview-toolbar">
        <button
          className="contract-secondary-btn"
          onClick={() => navigate('/contract-created')}
        >
          رجوع
        </button>

        <button
          className="contract-primary-btn"
          onClick={() => window.print()}
        >
          طباعة العقد / حفظ PDF
        </button>
      </div>

      {!hasContractData ? (
        <div className="preview-empty">
          <h2>لا توجد بيانات لعرض العقد</h2>
          <p>يبدو أنه لم يتم حفظ بيانات العقد حتى الآن.</p>
          <button
            className="contract-primary-btn"
            onClick={() => navigate('/contract-clauses')}
          >
            إدخال بنود العقد
          </button>
        </div>
      ) : (
        <article className="contract-document">
          <header className="contract-document-header">
            <h1>{contractName}</h1>
            <p>معاينة بيانات العقد</p>
          </header>

          <PartySection
            title="بيانات الطرف الأول"
            party={parties.firstParty}
          />

          <PartySection
            title="بيانات الطرف الثاني"
            party={parties.secondParty}
          />

          <section className="preview-section">
            <h2>بنود وتفاصيل العقد</h2>

            {clauseEntries.length > 0 ? (
              <div className="preview-fields-grid">
                {clauseEntries.map(([key, value]) => (
                  <div className="preview-field" key={key}>
                    <span>{fieldLabels[key] || formatLabel(key)}</span>
                    <p>{formatValue(value)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>لم يتم إدخال بنود العقد.</p>
            )}
          </section>

          <footer className="contract-document-footer">
            <p>
              هذه معاينة للبيانات المدخلة، ويجب مراجعة الصياغة القانونية
              للعقد قبل استخدامه أو توقيعه.
            </p>
          </footer>
        </article>
      )}
    </div>
  );
}

export default ContractPreviewPage;
