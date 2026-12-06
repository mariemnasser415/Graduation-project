
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addNotification } from '../Services/notifications'
import { useLanguage } from '../LanguageContext'
import './Common.css'
import './TenantInfoPage.css'
import './ContractClausesPage.css'

// أسماء أنواع العقود
const contractNames = {
  residential: 'عقد إيجار سكني',
  commercial: 'عقد إيجار تجاري',
  furnished: 'عقد إيجار مفروش',
  sale: 'عقد بيع',
  employment: 'عقد عمل',
  services: 'عقد تقديم خدمات',
  partnership: 'عقد شراكة',
  confidentiality: 'اتفاقية سرية معلومات',
  other: 'عقد اتفاق',
}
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
}
const englishSectionTitles = {
  'بيانات العقار': 'Property details', 'مدة الإيجار والقيمة': 'Lease term and rent',
  'الشروط والالتزامات': 'Terms and obligations', 'بيانات العين والنشاط التجاري': 'Premises and business activity',
  'الالتزامات والشروط': 'Obligations and terms', 'بيانات الوحدة والأثاث': 'Unit and furniture details',
  'بيانات المبيع': 'Item for sale', 'الثمن والسداد والتسليم': 'Price, payment, and delivery',
  'الضمانات والالتزامات': 'Warranties and obligations', 'طبيعة العمل': 'Job description',
  'الأجر ومواعيد العمل': 'Pay and working hours', 'الالتزامات وإنهاء العلاقة': 'Obligations and termination',
  'تفاصيل الخدمة': 'Service details', 'المقابل المالي وطريقة التنفيذ': 'Fees and delivery method',
  'المسؤوليات والشروط': 'Responsibilities and terms', 'موضوع الشراكة': 'Partnership purpose',
  'رأس المال والحصص': 'Capital and shares', 'الإدارة واتخاذ القرارات': 'Management and decisions',
  'المعلومات والغرض من الإفصاح': 'Information and disclosure purpose', 'مدة الالتزام والاستخدام': 'Confidentiality period and use',
  'موضوع الاتفاق': 'Agreement subject', 'التزامات وشروط الطرفين': 'Party obligations and terms',
}
const englishOptions = {
  'سكن خاص': 'Private residence', 'سكن عائلي': 'Family residence', 'غرض آخر': 'Other purpose',
  'شهريًا': 'Monthly', 'كل ثلاثة أشهر': 'Every three months', 'نصف سنوي': 'Twice a year', 'سنويًا': 'Annually',
  'حسب اتفاق الطرفين': 'As agreed by the parties', 'حسب الاتفاق': 'As agreed', 'أسبوعيًا': 'Weekly', 'يوميًا': 'Daily',
  'نقدًا بإيصال': 'Cash with receipt', 'نقدًا': 'Cash', 'تحويل بنكي': 'Bank transfer', 'محفظة إلكترونية': 'Digital wallet',
  'طريقة أخرى': 'Other method', 'أخرى': 'Other', 'بموافقة كتابية من المؤجر': 'With the landlord’s written consent',
  'غير مسموح': 'Not permitted', 'وفق اتفاق مكتوب آخر': 'As stated in another written agreement',
  'مدة الإيجار بالكامل': 'For the full lease term', 'دفعات': 'Installments', 'محدد المدة': 'Fixed term',
  'غير محدد المدة': 'Open-ended', 'حسب الاتفاق وبعد المراجعة القانونية': 'As agreed and after legal review',
  'دفعة واحدة': 'One payment', 'بعد التسليم': 'After delivery', 'حسب مراحل التنفيذ': 'By delivery milestones',
}

// تعريف الحقول الخاصة بكل نوع عقد
const contractSections = {
  residential: [
    {
      title: 'بيانات العقار',
      fields: [
        { name: 'propertyAddress', label: 'عنوان العقار بالتفصيل', type: 'textarea', required: true },
        { name: 'propertyDescription', label: 'وصف العقار ومساحته ومكوناته', type: 'textarea', required: true },
        { name: 'propertyPurpose', label: 'الغرض من استخدام العقار', type: 'select', required: true, options: ['سكن خاص', 'سكن عائلي', 'غرض آخر'] },
      ],
    },
    {
      title: 'مدة الإيجار والقيمة',
      fields: [
        { name: 'startDate', label: 'تاريخ بداية الإيجار', type: 'date', required: true },
        { name: 'endDate', label: 'تاريخ نهاية الإيجار', type: 'date', required: true },
        { name: 'rentAmount', label: 'قيمة الإيجار', type: 'number', required: true, placeholder: 'المبلغ بالجنيه المصري' },
        { name: 'rentFrequency', label: 'دورية دفع الإيجار', type: 'select', required: true, options: ['شهريًا', 'كل ثلاثة أشهر', 'نصف سنوي', 'سنويًا', 'حسب اتفاق الطرفين'] },
        { name: 'paymentMethod', label: 'طريقة السداد', type: 'select', required: true, options: ['نقدًا بإيصال', 'تحويل بنكي', 'محفظة إلكترونية', 'طريقة أخرى'] },
        { name: 'securityDeposit', label: 'قيمة مبلغ التأمين إن وجد', type: 'number', placeholder: 'المبلغ بالجنيه المصري' },
      ],
    },
    {
      title: 'الشروط والالتزامات',
      fields: [
        { name: 'maintenance', label: 'اتفاق الطرفين بشأن الصيانة والإصلاحات', type: 'textarea', required: true },
        { name: 'utilities', label: 'توزيع مسؤولية فواتير الكهرباء والمياه والغاز وغيرها', type: 'textarea' },
        { name: 'rentIncrease', label: 'هل توجد زيادة دورية في القيمة الإيجارية؟ وكيف يتم الاتفاق عليها؟', type: 'textarea' },
        { name: 'renewalTerms', label: 'شروط تجديد العقد', type: 'textarea' },
        { name: 'terminationTerms', label: 'شروط الإنهاء والإخلاء', type: 'textarea', required: true },
        { name: 'subletting', label: 'موقف التأجير من الباطن أو التنازل عن الإيجار', type: 'select', options: ['بموافقة كتابية من المؤجر', 'غير مسموح', 'وفق اتفاق مكتوب آخر'] },
      ],
    },
  ],

  commercial: [
    {
      title: 'بيانات العين والنشاط التجاري',
      fields: [
        { name: 'propertyAddress', label: 'عنوان المحل أو الوحدة التجارية', type: 'textarea', required: true },
        { name: 'propertyDescription', label: 'وصف العين ومساحتها ومكوناتها', type: 'textarea', required: true },
        { name: 'commercialActivity', label: 'النشاط التجاري المتفق عليه', type: 'text', required: true },
        { name: 'licensesResponsibility', label: 'مسؤولية استخراج وتجديد التراخيص', type: 'textarea', required: true },
      ],
    },
    {
      title: 'مدة الإيجار والقيمة',
      fields: [
        { name: 'startDate', label: 'تاريخ بداية الإيجار', type: 'date', required: true },
        { name: 'endDate', label: 'تاريخ نهاية الإيجار', type: 'date', required: true },
        { name: 'rentAmount', label: 'قيمة الإيجار', type: 'number', required: true },
        { name: 'rentFrequency', label: 'دورية السداد', type: 'select', required: true, options: ['شهريًا', 'كل ثلاثة أشهر', 'نصف سنوي', 'سنويًا', 'حسب الاتفاق'] },
        { name: 'paymentMethod', label: 'طريقة السداد', type: 'select', required: true, options: ['نقدًا بإيصال', 'تحويل بنكي', 'محفظة إلكترونية', 'أخرى'] },
        { name: 'securityDeposit', label: 'مبلغ التأمين إن وجد', type: 'number' },
        { name: 'rentIncrease', label: 'شروط الزيادة الإيجارية إن وجدت', type: 'textarea' },
      ],
    },
    {
      title: 'الالتزامات والشروط',
      fields: [
        { name: 'maintenance', label: 'مسؤولية الصيانة والإصلاحات', type: 'textarea', required: true },
        { name: 'utilities', label: 'مسؤولية المرافق والفواتير', type: 'textarea' },
        { name: 'modifications', label: 'شروط إجراء تعديلات أو تجهيزات بالعين', type: 'textarea' },
        { name: 'renewalTerms', label: 'شروط التجديد', type: 'textarea' },
        { name: 'terminationTerms', label: 'شروط إنهاء العقد والإخلاء', type: 'textarea', required: true },
      ],
    },
  ],

  furnished: [
    {
      title: 'بيانات الوحدة والأثاث',
      fields: [
        { name: 'propertyAddress', label: 'عنوان الوحدة المؤجرة', type: 'textarea', required: true },
        { name: 'propertyDescription', label: 'وصف الوحدة ومكوناتها', type: 'textarea', required: true },
        { name: 'furnitureList', label: 'قائمة الأثاث والأجهزة والمنقولات الموجودة بالوحدة', type: 'textarea', required: true, placeholder: 'اكتبي كل قطعة وعددها وحالتها' },
        { name: 'handoverCondition', label: 'حالة الوحدة والأثاث وقت التسليم', type: 'textarea', required: true },
      ],
    },
    {
      title: 'مدة الإيجار والقيمة',
      fields: [
        { name: 'startDate', label: 'تاريخ بداية الإيجار', type: 'date', required: true },
        { name: 'endDate', label: 'تاريخ نهاية الإيجار', type: 'date', required: true },
        { name: 'rentAmount', label: 'قيمة الإيجار', type: 'number', required: true },
        { name: 'rentFrequency', label: 'دورية السداد', type: 'select', required: true, options: ['شهريًا', 'أسبوعيًا', 'سنويًا', 'مدة الإيجار بالكامل', 'حسب الاتفاق'] },
        { name: 'paymentMethod', label: 'طريقة السداد', type: 'select', required: true, options: ['نقدًا بإيصال', 'تحويل بنكي', 'محفظة إلكترونية', 'أخرى'] },
        { name: 'securityDeposit', label: 'مبلغ التأمين إن وجد', type: 'number' },
      ],
    },
    {
      title: 'الشروط والالتزامات',
      fields: [
        { name: 'maintenance', label: 'مسؤولية صيانة الوحدة والأجهزة والأثاث', type: 'textarea', required: true },
        { name: 'utilities', label: 'مسؤولية فواتير المرافق والإنترنت', type: 'textarea' },
        { name: 'damageTerms', label: 'التعامل مع التلف أو فقدان الأثاث والمنقولات', type: 'textarea', required: true },
        { name: 'renewalTerms', label: 'شروط التجديد', type: 'textarea' },
        { name: 'terminationTerms', label: 'شروط الإنهاء والإخلاء وتسليم الوحدة', type: 'textarea', required: true },
      ],
    },
  ],

  sale: [
    {
      title: 'بيانات المبيع',
      fields: [
        { name: 'itemDescription', label: 'وصف المبيع بالتفصيل', type: 'textarea', required: true },
        { name: 'ownershipDocuments', label: 'بيانات مستندات الملكية أو مصدر الحق في التصرف', type: 'textarea', required: true },
        { name: 'itemCondition', label: 'حالة المبيع وقت الاتفاق', type: 'textarea', required: true },
        { name: 'saleLocation', label: 'مكان وجود المبيع', type: 'text' },
      ],
    },
    {
      title: 'الثمن والسداد والتسليم',
      fields: [
        { name: 'salePrice', label: 'إجمالي ثمن البيع', type: 'number', required: true },
        { name: 'paymentMethod', label: 'طريقة السداد', type: 'select', required: true, options: ['نقدًا', 'تحويل بنكي', 'دفعات', 'طريقة أخرى'] },
        { name: 'paymentDetails', label: 'تفاصيل الدفعات ومواعيدها', type: 'textarea', required: true },
        { name: 'deliveryDate', label: 'تاريخ التسليم المتفق عليه', type: 'date' },
        { name: 'deliveryTerms', label: 'شروط ومكان التسليم', type: 'textarea', required: true },
      ],
    },
    {
      title: 'الضمانات والالتزامات',
      fields: [
        { name: 'sellerObligations', label: 'التزامات البائع', type: 'textarea', required: true },
        { name: 'buyerObligations', label: 'التزامات المشتري', type: 'textarea', required: true },
        { name: 'expenses', label: 'توزيع المصروفات والرسوم', type: 'textarea' },
        { name: 'warranties', label: 'الضمانات المتفق عليها', type: 'textarea' },
        { name: 'terminationTerms', label: 'الشروط المتفق عليها عند الإخلال أو عدم التنفيذ', type: 'textarea' },
      ],
    },
  ],

  employment: [
    {
      title: 'طبيعة العمل',
      fields: [
        { name: 'jobTitle', label: 'المسمى الوظيفي', type: 'text', required: true },
        { name: 'jobDescription', label: 'وصف المهام والمسؤوليات', type: 'textarea', required: true },
        { name: 'workplace', label: 'مكان العمل', type: 'text', required: true },
        { name: 'contractDuration', label: 'مدة العقد', type: 'select', required: true, options: ['محدد المدة', 'غير محدد المدة', 'حسب الاتفاق وبعد المراجعة القانونية'] },
      ],
    },
    {
      title: 'الأجر ومواعيد العمل',
      fields: [
        { name: 'startDate', label: 'تاريخ بدء العمل', type: 'date', required: true },
        { name: 'endDate', label: 'تاريخ انتهاء العقد إن كان محدد المدة', type: 'date' },
        { name: 'salary', label: 'الأجر المتفق عليه', type: 'number', required: true },
        { name: 'salaryFrequency', label: 'دورية صرف الأجر', type: 'select', required: true, options: ['شهريًا', 'أسبوعيًا', 'يوميًا', 'حسب الاتفاق'] },
        { name: 'workHours', label: 'مواعيد وساعات العمل المتفق عليها', type: 'textarea', required: true },
        { name: 'weeklyRest', label: 'يوم أو أيام الراحة الأسبوعية', type: 'text' },
        { name: 'workLeave', label: 'الإجازات والمزايا المتفق عليها', type: 'textarea' },
      ],
    },
    {
      title: 'الالتزامات وإنهاء العلاقة',
      fields: [
        { name: 'employerObligations', label: 'التزامات صاحب العمل', type: 'textarea', required: true },
        { name: 'employeeObligations', label: 'التزامات العامل', type: 'textarea', required: true },
        { name: 'confidentiality', label: 'التزامات المحافظة على أسرار العمل', type: 'textarea' },
        { name: 'terminationTerms', label: 'شروط وإجراءات انتهاء علاقة العمل', type: 'textarea', required: true },
      ],
    },
  ],

  services: [
    {
      title: 'تفاصيل الخدمة',
      fields: [
        { name: 'serviceDescription', label: 'وصف الخدمة المطلوبة', type: 'textarea', required: true },
        { name: 'serviceDeliverables', label: 'المخرجات المطلوب تسليمها', type: 'textarea', required: true },
        { name: 'executionLocation', label: 'مكان تنفيذ الخدمة', type: 'text' },
        { name: 'startDate', label: 'تاريخ بدء تنفيذ الخدمة', type: 'date', required: true },
        { name: 'endDate', label: 'تاريخ الانتهاء أو التسليم', type: 'date', required: true },
      ],
    },
    {
      title: 'المقابل المالي وطريقة التنفيذ',
      fields: [
        { name: 'serviceFee', label: 'قيمة المقابل المالي', type: 'number', required: true },
        { name: 'paymentMethod', label: 'طريقة الدفع', type: 'select', required: true, options: ['دفعة واحدة', 'دفعات', 'بعد التسليم', 'حسب مراحل التنفيذ'] },
        { name: 'paymentDetails', label: 'تفاصيل الدفعات ومواعيدها', type: 'textarea', required: true },
        { name: 'deliveryStages', label: 'مراحل التنفيذ ومواعيد التسليم', type: 'textarea' },
        { name: 'acceptanceCriteria', label: 'معايير قبول الخدمة أو المخرجات', type: 'textarea', required: true },
      ],
    },
    {
      title: 'المسؤوليات والشروط',
      fields: [
        { name: 'providerObligations', label: 'التزامات مقدم الخدمة', type: 'textarea', required: true },
        { name: 'clientObligations', label: 'التزامات العميل', type: 'textarea', required: true },
        { name: 'modificationTerms', label: 'شروط التعديل وإعادة التنفيذ', type: 'textarea' },
        { name: 'terminationTerms', label: 'شروط إنهاء الاتفاق', type: 'textarea', required: true },
      ],
    },
  ],

  partnership: [
    {
      title: 'موضوع الشراكة',
      fields: [
        { name: 'partnershipPurpose', label: 'غرض ونشاط الشراكة', type: 'textarea', required: true },
        { name: 'partnershipLocation', label: 'مقر أو مكان ممارسة النشاط', type: 'text' },
        { name: 'partnershipDuration', label: 'مدة الشراكة', type: 'text', required: true },
        { name: 'startDate', label: 'تاريخ بدء الشراكة', type: 'date', required: true },
      ],
    },
    {
      title: 'رأس المال والحصص',
      fields: [
        { name: 'capital', label: 'إجمالي رأس المال المتفق عليه', type: 'number', required: true },
        { name: 'firstPartnerContribution', label: 'مساهمة الشريك الأول', type: 'textarea', required: true },
        { name: 'secondPartnerContribution', label: 'مساهمة الشريك الثاني', type: 'textarea', required: true },
        { name: 'profitDistribution', label: 'طريقة توزيع الأرباح', type: 'textarea', required: true },
        { name: 'lossDistribution', label: 'طريقة تحمل الخسائر', type: 'textarea', required: true },
      ],
    },
    {
      title: 'الإدارة واتخاذ القرارات',
      fields: [
        { name: 'management', label: 'مسؤوليات الإدارة وصلاحيات كل شريك', type: 'textarea', required: true },
        { name: 'decisionMaking', label: 'طريقة اتخاذ القرارات', type: 'textarea', required: true },
        { name: 'accounting', label: 'طريقة الحسابات ومراجعة الإيرادات والمصروفات', type: 'textarea' },
        { name: 'withdrawalTerms', label: 'شروط الانسحاب أو التنازل عن الحصة', type: 'textarea', required: true },
        { name: 'disputeResolution', label: 'طريقة تسوية الخلافات', type: 'textarea' },
      ],
    },
  ],

  confidentiality: [
    {
      title: 'المعلومات والغرض من الإفصاح',
      fields: [
        { name: 'confidentialInformation', label: 'تحديد المعلومات التي تعتبر سرية', type: 'textarea', required: true },
        { name: 'disclosurePurpose', label: 'الغرض المسموح من الاطلاع على المعلومات', type: 'textarea', required: true },
        { name: 'permittedPersons', label: 'الأشخاص المسموح لهم بالاطلاع', type: 'textarea' },
        { name: 'excludedInformation', label: 'المعلومات المستثناة من السرية إن وجدت', type: 'textarea' },
      ],
    },
    {
      title: 'مدة الالتزام والاستخدام',
      fields: [
        { name: 'startDate', label: 'تاريخ بدء الاتفاق', type: 'date', required: true },
        { name: 'confidentialityDuration', label: 'مدة الالتزام بالسرية', type: 'text', required: true },
        { name: 'usageRestrictions', label: 'قيود استخدام المعلومات', type: 'textarea', required: true },
        { name: 'securityMeasures', label: 'إجراءات حماية المعلومات', type: 'textarea' },
        { name: 'returnInformation', label: 'إجراءات إعادة أو إتلاف المعلومات', type: 'textarea', required: true },
        { name: 'breachTerms', label: 'الإجراءات المتفق عليها عند الإخلال بالسرية', type: 'textarea', required: true },
      ],
    },
  ],

  other: [
    {
      title: 'موضوع الاتفاق',
      fields: [
        { name: 'agreementSubject', label: 'موضوع العقد', type: 'text', required: true },
        { name: 'agreementDescription', label: 'شرح وتفاصيل الاتفاق', type: 'textarea', required: true },
        { name: 'startDate', label: 'تاريخ بداية الاتفاق', type: 'date' },
        { name: 'endDate', label: 'تاريخ نهاية الاتفاق إن وجد', type: 'date' },
        { name: 'financialValue', label: 'القيمة المالية إن وجدت', type: 'number' },
        { name: 'paymentDetails', label: 'طريقة ومواعيد الدفع إن وجدت', type: 'textarea' },
      ],
    },
    {
      title: 'التزامات وشروط الطرفين',
      fields: [
        { name: 'firstPartyObligations', label: 'التزامات الطرف الأول', type: 'textarea', required: true },
        { name: 'secondPartyObligations', label: 'التزامات الطرف الثاني', type: 'textarea', required: true },
        { name: 'terminationTerms', label: 'شروط إنهاء الاتفاق', type: 'textarea' },
        { name: 'disputeResolution', label: 'طريقة تسوية الخلافات', type: 'textarea' },
      ],
    },
  ],
}

function readSavedClauses() {
  try {
    const saved = JSON.parse(localStorage.getItem('contractClauses') || '{}')
    return saved && typeof saved === 'object' ? saved : {}
  } catch {
    return {}
  }
}

function ContractClausesPage() {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const isEnglish = language === 'en'

  let savedParties = {}

  try {
    savedParties = JSON.parse(localStorage.getItem('contractParties') || '{}')
  } catch {
    savedParties = {}
  }

  const contractType =
    savedParties.contractType ||
    localStorage.getItem('contractType') ||
    'other'

  const contractName =
    contractType === 'other'
      ? localStorage.getItem('otherContractType') || (isEnglish ? 'Other agreement' : 'عقد آخر')
      : (isEnglish ? englishContractNames[contractType] : contractNames[contractType]) || (isEnglish ? 'Agreement' : 'عقد اتفاق')

  const sections = contractSections[contractType] || contractSections.other

  const [form, setForm] = useState(() => readSavedClauses())
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  function handleChange(name, value) {
    setForm((current) => ({
      ...current,
      [name]: value,
    }))
    setError('')
    setFieldErrors((current) => ({ ...current, [name]: '' }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const nextFieldErrors = {}
    for (const section of sections) {
      for (const field of section.fields) {
        const value = String(form[field.name] ?? '').trim()
        if (field.required && !value) {
          nextFieldErrors[field.name] = isEnglish ? 'This field is required.' : 'هذا الحقل مطلوب.'
        } else if (field.type === 'select' && value && !field.options.includes(value)) {
          nextFieldErrors[field.name] = isEnglish ? 'Choose an option from the list.' : 'اختاري قيمة من القائمة.'
        } else if (field.type === 'number' && value) {
          const amount = Number(value)
          if (!Number.isFinite(amount) || amount < 0 || (field.required && amount <= 0)) {
            nextFieldErrors[field.name] = field.required
              ? (isEnglish ? 'Enter an amount greater than zero.' : 'أدخلي مبلغًا أكبر من صفر.')
              : (isEnglish ? 'Enter a positive amount or leave this field blank.' : 'أدخلي مبلغًا صحيحًا موجبًا أو اتركي الحقل فارغًا.')
          }
        } else if (field.type === 'date' && value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
          nextFieldErrors[field.name] = isEnglish ? 'Enter a valid date.' : 'أدخلي تاريخًا صحيحًا.'
        }
      }
    }
    setFieldErrors(nextFieldErrors)
    if (Object.keys(nextFieldErrors).length) {
      setError(isEnglish ? 'Review the highlighted fields before saving the contract terms.' : 'راجعي الحقول الموضحة قبل حفظ بنود العقد.')
      return
    }

    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setError(isEnglish ? 'The contract end date must be after its start date.' : 'تاريخ نهاية العقد يجب أن يكون بعد تاريخ بدايته.')
      setFieldErrors((current) => ({ ...current, endDate: isEnglish ? 'Choose a date after the start date.' : 'اختاري تاريخًا بعد تاريخ البداية.' }))
      return
    }

    try {
      const clausesData = {
        ...form,
        contractType,
        contractName,
        savedAt: new Date().toISOString(),
      }

      localStorage.setItem('contractClauses', JSON.stringify(clausesData))

      addNotification(isEnglish ? 'Contract terms saved successfully.' : 'تم حفظ بنود العقد بنجاح.')

      navigate('/contract-created')
    } catch {
      setError(isEnglish ? 'Could not save the terms. Check available storage and try again.' : 'تعذر حفظ البنود. تأكدي من مساحة التخزين وحاولي مرة أخرى.')
    }
  }

  function renderField(field) {
    const id = `clause-${field.name}`
    const value = form[field.name] ?? ''

    return (
      <label className="tenant-field" htmlFor={id} key={field.name}>
        {isEnglish ? field.name.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase()) : field.label}

        {field.type === 'textarea' ? (
          <textarea
            id={id}
            rows={3}
            value={value}
            required={Boolean(field.required)}
            placeholder={isEnglish ? '' : field.placeholder || ''}
            onChange={(event) => handleChange(field.name, event.target.value)}
          />
        ) : field.type === 'select' ? (
          <select
            id={id}
            value={value}
            required={Boolean(field.required)}
            onChange={(event) => handleChange(field.name, event.target.value)}
          >
            <option value="">{isEnglish ? 'Choose' : 'اختاري'}</option>
            {field.options.map((option) => (
              <option value={option} key={option}>
                {isEnglish ? englishOptions[option] || option : option}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={id}
            type={field.type}
            min={
              field.type === 'number'
                ? '0'
                : field.name === 'endDate'
                  ? form.startDate || undefined
                  : undefined
            }
            step={field.type === 'number' ? '0.01' : undefined}
            value={value}
            required={Boolean(field.required)}
            placeholder={isEnglish ? '' : field.placeholder || ''}
            onChange={(event) => handleChange(field.name, event.target.value)}
          />
        )}
        {fieldErrors[field.name] && <small className="field-error" role="alert">{fieldErrors[field.name]}</small>}
      </label>
    )
  }

  return (
    <main className="app-page tenant-page" dir={isEnglish ? 'ltr' : 'rtl'}>
      <section className="app-container tenant-container">
        <header className="app-header">
          <button
            type="button"
            className="back-btn"
            onClick={() => navigate(-1)}
            aria-label={isEnglish ? 'Back' : 'رجوع'}
          >
            ‹
          </button>

          <h1 className="app-title">{isEnglish ? 'Contract terms' : 'بنود العقد'}</h1>
        </header>

        <div className="contract-type-summary">
          <span>{isEnglish ? 'Contract type' : 'نوع العقد'}</span>
          <strong>{contractName}</strong>
        </div>

        <p className="tenant-description">
          {isEnglish ? 'Enter the agreement details and terms for this contract. Fields marked * are required.' : 'أدخل تفاصيل الاتفاق والشروط الخاصة بهذا النوع من العقود. الحقول المميزة بعلامة * مطلوبة.'}
        </p>

        <form className="card tenant-form clauses-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {sections.map((section, index) => (
            <section className="clauses-section" key={section.title}>
              <h2 className="clauses-section-title">
                {index + 1}. {isEnglish ? englishSectionTitles[section.title] || `Section ${index + 1}` : section.title}
              </h2>

              <div className="clauses-fields-grid">
                {section.fields.map(renderField)}
              </div>
            </section>
          ))}

          <section className="clauses-section">
            <h2 className="clauses-section-title">
              {isEnglish ? 'Additional terms' : 'شروط إضافية'}
            </h2>

            <label className="tenant-field" htmlFor="additionalTerms">
              {isEnglish ? 'Additional agreements or terms between the parties' : 'أي اتفاقات أو شروط إضافية بين الطرفين'}
              <textarea
                id="additionalTerms"
                rows={5}
                value={form.additionalTerms || ''}
                onChange={(event) =>
                  handleChange('additionalTerms', event.target.value)
                }
                placeholder={isEnglish ? 'Enter any other terms agreed by the parties...' : 'اكتب أي شروط أخرى اتفق عليها الطرفان...'}
              />
            </label>
          </section>

          <div className="clauses-legal-note">
            <strong>{isEnglish ? 'Note:' : 'تنبيه:'}</strong>
            <p>
              {isEnglish
                ? 'This information is used to prepare a contract draft. A legal professional should review the wording and supporting documents under Egyptian law before signing or relying on it.'
                : 'هذه البيانات تُستخدم لإعداد مسودة العقد. يجب مراجعة الصياغة القانونية والمستندات والاشتراطات المنطبقة وفق القانون المصري بواسطة مختص قانوني قبل التوقيع أو الاعتماد.'}
            </p>
          </div>

          <button className="btn btn-primary" type="submit">
            {isEnglish ? 'Save terms and continue' : 'حفظ البنود ومتابعة'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default ContractClausesPage
