 // كل دالة بترجع نص الخطأ، أو '' لو القيمة سليمة

export const normalizeDigits = (value) =>
  String(value ?? '')
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
export const validateFullName = (v) =>
  String(v ?? '').trim().length < 3 ? 'اكتبي الاسم كاملًا، 3 أحرف على الأقل.' : ''

export const validateEmail = (v, { required = false } = {}) => {
  const value = String(v ?? '').trim()
  if (!value) return required ? 'البريد الإلكتروني مطلوب.' : ''
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ? ''
    : 'أدخلي بريدًا إلكترونيًا صحيحًا.'
}

export const validateEgyptianPhone = (v, { required = true } = {}) => {
  const value = String(v ?? '').trim()
  if (!value) return required ? 'رقم الهاتف مطلوب.' : ''
  return /^01[0125]\d{8}$/.test(value)
    ? ''
    : 'أدخلي رقم هاتف مصري صحيحًا مكوّنًا من 11 رقمًا.'
}

export const validateIdentityNumber = (v) => {
  const value = String(v ?? '')
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))

  return /^\d{14}$/.test(value)
    ? ''
    : 'رقم الهوية يجب أن يتكوّن من 14 رقمًا فقط.'
}
export const validateAddress = (v) =>
  String(v ?? '').trim().length >= 5
    ? ''
    : 'اكتبي عنوانًا كاملًا، 5 أحرف على الأقل.'

export const validateNationality = (v) => {
  const value = String(v ?? '').trim()
  if (!value) return ''
  return /^[\p{L}][\p{L} -]{1,49}$/u.test(value)
    ? ''
    : 'اكتبي جنسية صحيحة من حرفين إلى 50 حرفًا.'
}

export const validateOptionalText = (v, label) => {
  const value = String(v ?? '').trim()
  return value && value.length < 2 ? `${label} يجب أن يكون حرفين على الأقل.` : ''
}

export function validateParty(party) {
  return {
    fullName: validateFullName(party.fullName),
    nationality: validateNationality(party.nationality),
    identityNumber: validateIdentityNumber(party.identityNumber),
    phone: validateEgyptianPhone(party.phone),
    email: validateEmail(party.email),
    address: validateAddress(party.address),
    occupation: validateOptionalText(party.occupation, 'المهنة'),
  }
}

export const validateIdentifier = (v) => {
  const x = String(v ?? '').trim()
  const isEmail = !validateEmail(x, { required: true })
  const isPhone = !validateEgyptianPhone(x)
  return isEmail || isPhone ? '' : 'اكتبي بريد إلكتروني أو رقم موبايل صحيح'
}

export const validatePassword = (v) =>
  String(v ?? '').length < 8 ? 'كلمة السر لازم تكون 8 أحرف على الأقل' : ''

export const validateConfirm = (password, confirm) =>
  password !== confirm ? 'كلمتا السر غير متطابقتين' : ''
