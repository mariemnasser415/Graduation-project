import { createContext, useContext, useEffect, useState } from 'react'

const LanguageContext = createContext(null)

const translations = {
  ar: {
    settings: 'الإعدادات',
    admin: 'لوحة الأدمن',
    darkMode: 'الوضع الداكن',
    home: 'الرئيسية',
    contracts: 'سجل العقود',
    assistant: 'المساعد الذكي',
    profile: 'الملف الشخصي',
    editProfile: 'تعديل البيانات',
    changePassword: 'تغيير كلمة السر',
    createContract: 'إنشاء عقد الآن',
    notifications: 'الإشعارات',
    language: 'اللغة',
    logout: 'تسجيل الخروج',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    back: 'رجوع',
    fullName: 'الاسم بالكامل',
    fullNamePh: 'اكتبي الاسم كما يظهر في الهوية',
    nationality: 'الجنسية',
    nationalityPh: 'مثال: مصرية',
    identityNumber: 'رقم الهوية (14 رقمًا)',
    identityNumberPh: 'أدخلي رقم الهوية',
    identityDigitsOnly: 'رقم الهوية يجب أن يحتوي على أرقام فقط.',
    identityDigitsLength: 'رقم الهوية يجب أن يتكوّن من 14 رقمًا بالضبط.',
    phone: 'رقم الهاتف',
    phonePh: '01xxxxxxxxx',
    email: 'البريد الإلكتروني',
    emailPh: 'name@example.com',
    address: 'العنوان',
    addressPh: 'المحافظة، المدينة، الشارع، ورقم العقار',
    saveContinue: 'حفظ ومتابعة',
    reviewData: 'راجعي البيانات الموضحة قبل المتابعة.',
    saveError: 'تعذر حفظ البيانات. حاولي مرة أخرى.',
    landlordTitle: 'بيانات المؤجر',
    landlordDesc: 'أدخلي بيانات المؤجر للبدء، ثم انتقلي إلى بنود العقد.',
    landlordCapacity: 'صفة المؤجر',
    owner: 'مالك',
    agent: 'وكيل',
    landlordAddress: 'عنوان المؤجر',
    landlordSaved: 'تم حفظ بيانات المؤجر بنجاح.',
    chooseCapacity: 'اختاري صفة المؤجر.',
    contractTypeTitle: 'اختيار نوع العقد',
    contractTypeDesc: 'اختاري نوع العقد قبل إدخال بيانات الأطراف.',
    contractTypeLabel: 'نوع العقد',
    contractTypePlaceholder: 'اختاري نوع العقد',
    otherContractType: 'اكتبي نوع العقد',
    otherContractTypePh: 'مثال: عقد شراكة',
    chooseContractType: 'اختاري نوع العقد أولًا.',
    enterContractType: 'اكتبي نوع العقد.',
    continueFirstParty: 'متابعة لبيانات الطرف الأول',
    residentialLease: 'إيجار سكني',
    commercialLease: 'إيجار تجاري',
    furnishedLease: 'إيجار مفروش',
    saleContract: 'عقد بيع',
    employmentContract: 'عقد عمل',
    servicesContract: 'تقديم خدمات',
    partnershipContract: 'عقد شراكة',
    confidentialityAgreement: 'اتفاقية سرية',
    other: 'أخرى',
    firstParty: 'الطرف الأول',
    secondParty: 'الطرف الثاني',
    landlord: 'المؤجر',
    tenant: 'المستأجر',
    seller: 'البائع',
    buyer: 'المشتري',
    employer: 'صاحب العمل',
    employee: 'الموظف',
    serviceProvider: 'مقدم الخدمة',
    customer: 'العميل',
    partnerOne: 'الشريك الأول',
    partnerTwo: 'الشريك الثاني',
    disclosingParty: 'الطرف المفصح',
    receivingParty: 'الطرف المستلم',
    partyFirstDescription: 'أدخلي بيانات {role} للبدء، ثم انتقلي للطرف الآخر.',
    partySecondDescription: 'أدخلي بيانات {role} لإكمال أطراف العقد.',
    sameIdentity: 'رقم الهوية مطابق للطرف الأول. أدخلي رقم هوية مختلفًا.',
    partiesSaved: 'تم حفظ بيانات طرفي العقد بنجاح.',
    partySaveError: 'تعذر حفظ البيانات. حاولي مرة أخرى.',
    nextSecondParty: 'التالي: بيانات الطرف الثاني',
    addressResidence: 'عنوان السكن',
    occupation: 'المهنة',
    tenantLandlordTitle: 'بيانات المؤجر والمستأجر',
    partiesTitle: 'بيانات أطراف العقد',
    tenantLandlordDesc: 'أدخلي بيانات المؤجر والمستأجر المطلوبة لإعداد العقد.',
    partiesDesc: 'أدخلي بيانات طرفي العقد لإعداده.',
  },
  en: {
    settings: 'Settings',
    admin: 'Admin dashboard',
    darkMode: 'Dark mode',
    home: 'Home',
    contracts: 'Contract history',
    assistant: 'AI assistant',
    profile: 'Profile',
    editProfile: 'Edit profile',
    changePassword: 'Change password',
    createContract: 'Create a contract',
    notifications: 'Notifications',
    language: 'Language',
    logout: 'Log out',
    login: 'Log in',
    register: 'Create account',
    back: 'Back',
    fullName: 'Full name',
    fullNamePh: 'Enter your name as shown on your ID',
    nationality: 'Nationality',
    nationalityPh: 'For example: Egyptian',
    identityNumber: 'National ID number (14 digits)',
    identityNumberPh: 'Enter your 14-digit national ID',
    identityDigitsOnly: 'The ID number can contain digits only.',
    identityDigitsLength: 'The national ID must contain exactly 14 digits.',
    phone: 'Phone number',
    phonePh: '01xxxxxxxxx',
    email: 'Email address',
    emailPh: 'name@example.com',
    address: 'Address',
    addressPh: 'Governorate, city, street, and building number',
    saveContinue: 'Save and continue',
    reviewData: 'Review the highlighted fields before continuing.',
    saveError: 'Could not save the information. Please try again.',
    landlordTitle: 'Landlord details',
    landlordDesc: 'Enter the landlord details to continue to the contract terms.',
    landlordCapacity: 'Landlord role',
    owner: 'Owner',
    agent: 'Agent',
    landlordAddress: 'Landlord address',
    landlordSaved: 'Landlord details saved.',
    chooseCapacity: 'Choose the landlord role.',
    contractTypeTitle: 'Choose a contract type',
    contractTypeDesc: 'Choose the contract type before entering the parties’ details.',
    contractTypeLabel: 'Contract type',
    contractTypePlaceholder: 'Select a contract type',
    otherContractType: 'Enter the contract type',
    otherContractTypePh: 'For example: Partnership agreement',
    chooseContractType: 'Choose a contract type first.',
    enterContractType: 'Enter the contract type.',
    continueFirstParty: 'Continue to first party details',
    residentialLease: 'Residential lease',
    commercialLease: 'Commercial lease',
    furnishedLease: 'Furnished lease',
    saleContract: 'Sale contract',
    employmentContract: 'Employment contract',
    servicesContract: 'Services agreement',
    partnershipContract: 'Partnership agreement',
    confidentialityAgreement: 'Confidentiality agreement',
    other: 'Other',
    firstParty: 'First party',
    secondParty: 'Second party',
    landlord: 'Landlord',
    tenant: 'Tenant',
    seller: 'Seller',
    buyer: 'Buyer',
    employer: 'Employer',
    employee: 'Employee',
    serviceProvider: 'Service provider',
    customer: 'Customer',
    partnerOne: 'Partner one',
    partnerTwo: 'Partner two',
    disclosingParty: 'Disclosing party',
    receivingParty: 'Receiving party',
    partyFirstDescription: 'Enter the {role} details, then continue to the other party.',
    partySecondDescription: 'Enter the {role} details to complete the contract parties.',
    sameIdentity: 'This ID matches the first party. Enter a different ID number.',
    partiesSaved: 'Contract party details saved.',
    partySaveError: 'Could not save the details. Please try again.',
    nextSecondParty: 'Next: second party details',
    addressResidence: 'Residential address',
    occupation: 'Occupation',
    tenantLandlordTitle: 'Landlord and tenant details',
    partiesTitle: 'Contract party details',
    tenantLandlordDesc: 'Enter the landlord and tenant details required for the contract.',
    partiesDesc: 'Enter both parties’ details to prepare the contract.',
  },
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') === 'en' ? 'en' : 'ar'
  })
  const [theme, setTheme] = useState(() => (
    localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'
  ))

  useEffect(() => {
    localStorage.setItem('language', language)
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.title = language === 'en' ? 'LegalLens | Understand your contracts' : 'LegalLens | افهم عقودك'
  }, [language])

  useEffect(() => {
    localStorage.setItem('theme', theme)
    document.documentElement.dataset.theme = theme
  }, [theme])

  function t(key) {
    return translations[language][key] || translations.ar[key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, theme, setTheme, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error('useLanguage لازم يُستخدم داخل LanguageProvider')
  }

  return context
}
