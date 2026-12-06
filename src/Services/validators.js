 // كل دالة بترجع نص الخطأ، أو '' لو القيمة سليمة

export const normalizeDigits = (value) =>
  String(value ?? '')
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
export const validateFullName = (v, language = 'ar') =>
  String(v ?? '').trim().length < 3
    ? language === 'en'
      ? 'Enter a full name with at least 3 characters.'
      : 'اكتب الاسم كاملًا، 3 أحرف على الأقل.'
    : ''

export const validateEmail = (v, { required = false, language = 'ar' } = {}) => {
  const value = String(v ?? '').trim()
  if (!value) {
    if (!required) return ''
    return language === 'en' ? 'Email address is required.' : 'البريد الإلكتروني مطلوب.'
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ? ''
    : language === 'en'
      ? 'Enter a valid email address.'
      : 'أدخل بريدًا إلكترونيًا صحيحًا.'
}

export const validateEgyptianPhone = (v, { required = true, language = 'ar' } = {}) => {
  const value = String(v ?? '').trim()
  if (!value) {
    if (!required) return ''
    return language === 'en' ? 'Phone number is required.' : 'رقم الهاتف مطلوب.'
  }
  return /^01[0125]\d{8}$/.test(value)
    ? ''
    : language === 'en'
      ? 'Enter a valid 11-digit Egyptian mobile number.'
      : 'أدخل رقم هاتف مصري صحيحًا مكوّنًا من 11 رقمًا.'
}

export const validateIdentityNumber = (v, language = 'ar') => {
  const value = String(v ?? '')
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))

  return /^\d{14}$/.test(value)
    ? ''
    : language === 'en'
      ? 'The national ID must contain exactly 14 digits.'
      : 'رقم الهوية يجب أن يتكوّن من 14 رقمًا فقط.'
}
export const validateAddress = (v, language = 'ar') =>
  String(v ?? '').trim().length >= 5
    ? ''
    : language === 'en'
      ? 'Enter a complete address with at least 5 characters.'
      : 'اكتب عنوانًا كاملًا، 5 أحرف على الأقل.'

export const validateNationality = (v, language = 'ar') => {
  const value = String(v ?? '').trim()
  if (!value) return ''
  return /^[\p{L}][\p{L} -]{1,49}$/u.test(value)
    ? ''
    : language === 'en'
      ? 'Enter a nationality using 2 to 50 letters.'
      : 'اكتب جنسية صحيحة من حرفين إلى 50 حرفًا.'
}

export const validateOptionalText = (v, label, language = 'ar') => {
  const value = String(v ?? '').trim()
  if (!value || value.length >= 2) return ''
  return language === 'en'
    ? `${label} must be at least 2 characters.`
    : `${label} يجب أن يكون حرفين على الأقل.`
}

export function validateParty(party, language = 'ar') {
  return {
    fullName: validateFullName(party.fullName, language),
    nationality: validateNationality(party.nationality, language),
    identityNumber: validateIdentityNumber(party.identityNumber, language),
    phone: validateEgyptianPhone(party.phone, { language }),
    email: validateEmail(party.email, { language }),
    address: validateAddress(party.address, language),
    occupation: validateOptionalText(party.occupation, language === 'en' ? 'Occupation' : 'المهنة', language),
  }
}

export const validateIdentifier = (v, language = 'ar') => {
  const x = String(v ?? '').trim()
  const isEmail = !validateEmail(x, { required: true, language })
  const isPhone = !validateEgyptianPhone(x)
  return isEmail || isPhone
    ? ''
    : language === 'en'
      ? 'Enter a valid email address or mobile number.'
      : 'اكتب بريد إلكتروني أو رقم موبايل صحيح'
}

export const validatePassword = (v, language = 'ar') =>
  String(v ?? '').length < 8
    ? language === 'en'
      ? 'Password must be at least 8 characters.'
      : 'كلمة السر لازم تكون 8 أحرف على الأقل'
    : ''

export const validateConfirm = (password, confirm, language = 'ar') =>
  password !== confirm
    ? language === 'en'
      ? 'Passwords do not match.'
      : 'كلمتا السر غير متطابقتين'
    : ''
