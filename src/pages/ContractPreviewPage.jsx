
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../LanguageContext';
import EmptyState from '../components/EmptyState';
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
const englishContractNames = {
  residential: 'Residential lease',
  commercial: 'Commercial lease',
  furnished: 'Furnished lease',
  sale: 'Sale contract',
  employment: 'Employment contract',
  services: 'Services agreement',
  partnership: 'Partnership agreement',
  confidentiality: 'Confidentiality agreement',
  other: 'Other agreement',
};
const englishPartyFieldLabels = {
  fullName: 'Full name',
  identityNumber: 'National ID number',
  phone: 'Phone number',
  email: 'Email address',
  address: 'Address',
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

function formatEnglishLabel(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (character) => character.toUpperCase());
}

const englishSavedOptions = {
  'سكن خاص': 'Private residence', 'سكن عائلي': 'Family residence', 'غرض آخر': 'Other purpose',
  'شهريًا': 'Monthly', 'كل ثلاثة أشهر': 'Every three months', 'نصف سنوي': 'Twice a year', 'سنويًا': 'Annually',
  'حسب اتفاق الطرفين': 'As agreed by the parties', 'حسب الاتفاق': 'As agreed', 'أسبوعيًا': 'Weekly', 'يوميًا': 'Daily',
  'نقدًا بإيصال': 'Cash with receipt', 'نقدًا': 'Cash', 'تحويل بنكي': 'Bank transfer', 'محفظة إلكترونية': 'Digital wallet',
  'طريقة أخرى': 'Other method', 'أخرى': 'Other', 'دفعة واحدة': 'One payment', 'دفعات': 'Installments',
  'بعد التسليم': 'After delivery', 'حسب مراحل التنفيذ': 'By delivery milestones', 'محدد المدة': 'Fixed term',
  'غير محدد المدة': 'Open-ended', 'ذكر': 'Male', 'أنثى': 'Female', 'أفضل عدم التحديد': 'Prefer not to say',
};

function formatValue(value, isEnglish) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  if (typeof value === 'boolean') {
    return isEnglish ? (value ? 'Yes' : 'No') : (value ? 'نعم' : 'لا');
  }

  if (Array.isArray(value)) {
    return value.map((item) => isEnglish ? englishSavedOptions[item] || item : item).join(isEnglish ? ', ' : '، ');
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return isEnglish ? englishSavedOptions[String(value)] || String(value) : String(value);
}

function PartySection({ title, party, isEnglish }) {
  if (!party) return null;

  return (
    <section className="preview-section">
      <h2>{title}</h2>

      <div className="preview-fields-grid">
        {Object.entries(party).map(([key, value]) => (
          <div className="preview-field" key={key}>
            <span>{isEnglish ? englishPartyFieldLabels[key] || formatEnglishLabel(key) : partyFieldLabels[key] || formatLabel(key)}</span>
            <p>{formatValue(value, isEnglish)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ContractPreviewPage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isEnglish = language === 'en';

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

  const contractName = isEnglish
    ? (contractType === 'other'
        ? localStorage.getItem('otherContractType')
        : englishContractNames[contractType]) || 'Contract'
    :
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
    <div className="contract-preview-page" dir={isEnglish ? 'ltr' : 'rtl'}>
      <div className="preview-toolbar">
        <button
          className="contract-secondary-btn"
          onClick={() => navigate('/contract-created')}
        >
          {isEnglish ? 'Back' : 'رجوع'}
        </button>

        <button
          className="contract-primary-btn"
          onClick={() => window.print()}
        >
          {isEnglish ? 'Print contract / Save as PDF' : 'طباعة العقد / حفظ PDF'}
        </button>
      </div>

      {!hasContractData ? (
        <EmptyState
          className="preview-empty"
          kind="document"
          title={isEnglish ? 'No contract data to display' : 'لا توجد بيانات لعرض العقد'}
          description={isEnglish ? 'Contract information has not been saved yet.' : 'يبدو أنه لم يتم حفظ بيانات العقد حتى الآن.'}
        >
          <button
            className="contract-primary-btn"
            onClick={() => navigate('/contract-clauses')}
          >
            {isEnglish ? 'Enter contract terms' : 'إدخال بنود العقد'}
          </button>
        </EmptyState>
      ) : (
        <article className="contract-document">
          <header className="contract-document-header">
            <h1>{contractName}</h1>
            <p>{isEnglish ? 'Contract preview' : 'معاينة بيانات العقد'}</p>
          </header>

          <PartySection
            title={isEnglish ? 'First party details' : 'بيانات الطرف الأول'}
            party={parties.firstParty}
            isEnglish={isEnglish}
          />

          <PartySection
            title={isEnglish ? 'Second party details' : 'بيانات الطرف الثاني'}
            party={parties.secondParty}
            isEnglish={isEnglish}
          />

          <section className="preview-section">
            <h2>{isEnglish ? 'Contract terms and details' : 'بنود وتفاصيل العقد'}</h2>

            {clauseEntries.length > 0 ? (
              <div className="preview-fields-grid">
                {clauseEntries.map(([key, value]) => (
                  <div className="preview-field" key={key}>
                    <span>{isEnglish ? formatEnglishLabel(key) : fieldLabels[key] || formatLabel(key)}</span>
                    <p>{formatValue(value, isEnglish)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>{isEnglish ? 'No contract terms were entered.' : 'لم يتم إدخال بنود العقد.'}</p>
            )}
          </section>

          <footer className="contract-document-footer">
            <p>
              {isEnglish
                ? 'This is a preview of the information entered. Have the contract wording reviewed before using or signing it.'
                : 'هذه معاينة للبيانات المدخلة، ويجب مراجعة الصياغة القانونية للعقد قبل استخدامه أو توقيعه.'}
            </p>
          </footer>
        </article>
      )}
    </div>
  );
}

export default ContractPreviewPage;
