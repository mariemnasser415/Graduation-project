import { readAdminSettings, recordAdminActivity } from './adminSettings'

// وضع تجريبي لحد ما الـ Backend يجهز (غيّره بـ VITE_USE_MOCK=false في ملف .env)
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const API_URL = 'http://localhost:5000/api/auth'
const ADMIN_API_URL = 'http://localhost:5000/api/admin/admins'
const DEMO_ADMIN_IDENTIFIER = 'legellens1@gmail.com'

const normalizeIdentifier = (identifier) => String(identifier ?? '').trim().toLowerCase()

async function hashPassword(password) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('يتطلب تسجيل الدخول التجريبي متصفحًا حديثًا أو اتصال localhost آمنًا.')
  }

  const bytes = new TextEncoder().encode(String(password))
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function readMockUsers() {
  try {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    return Array.isArray(users) ? users : []
  } catch {
    return []
  }
}

function persistMockSession(user) {
  localStorage.setItem('user', JSON.stringify(user))
  localStorage.setItem('token', 'demo-token')
  if (user.role === 'admin') {
    const expiresAt = Date.now() + readAdminSettings().sessionHours * 60 * 60 * 1000
    localStorage.setItem('adminSessionExpiresAt', String(expiresAt))
    recordAdminActivity('تم تسجيل دخول أدمن.', 'An admin signed in.')
  } else {
    localStorage.removeItem('adminSessionExpiresAt')
  }
}

export const authService = {

  // إنشاء حساب
  async register({ fullName, identifier, password, language = 'ar' }) {
    if (USE_MOCK) {
      await wait(400)
      const normalizedIdentifier = normalizeIdentifier(identifier)
      const users = readMockUsers()
      const existingIndex = users.findIndex(
        (user) => normalizeIdentifier(user.identifier) === normalizedIdentifier,
      )
      if (existingIndex !== -1 && users[existingIndex].passwordHash) {
        throw new Error(language === 'en'
          ? 'This email or phone number is already registered.'
          : 'هذا البريد الإلكتروني أو الرقم مسجل بالفعل.')
      }

      const user = {
        fullName: String(fullName ?? '').trim(),
        identifier: normalizedIdentifier,
        email: normalizedIdentifier.includes('@') ? normalizedIdentifier : '',
        passwordHash: await hashPassword(password),
        role: normalizedIdentifier === DEMO_ADMIN_IDENTIFIER ? 'admin' : 'user',
      }
      if (existingIndex === -1) users.push(user)
      else users[existingIndex] = user
      localStorage.setItem('users', JSON.stringify(users))

      const safeUser = { fullName: user.fullName, identifier: user.identifier, email: user.email, role: user.role }
      persistMockSession(safeUser)
      return { success: true, user: safeUser, token: 'demo-token' }
    }

    const res = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, identifier, password }),
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.message || 'حدث خطأ أثناء إنشاء الحساب')
    }

    return data
  },


  async login({ identifier, password, language = 'ar' }) {
    if (USE_MOCK) {
      await wait(400)
      const normalizedIdentifier = normalizeIdentifier(identifier)
      const users = readMockUsers()
      const userIndex = users.findIndex(
        (savedUser) => normalizeIdentifier(savedUser.identifier) === normalizedIdentifier,
      )
      const user = users[userIndex]
      const passwordHash = await hashPassword(password)

      if (!user?.passwordHash || user.passwordHash !== passwordHash) {
        throw new Error(language === 'en'
          ? 'The email or password is incorrect, or this account is not registered.'
          : 'البريد الإلكتروني أو كلمة السر غير صحيحة، أو الحساب غير مسجل.')
      }

      const role = normalizedIdentifier === DEMO_ADMIN_IDENTIFIER ? 'admin' : (user.role || 'user')
      if (user.role !== role) {
        users[userIndex] = { ...user, role }
        localStorage.setItem('users', JSON.stringify(users))
      }
      const safeUser = { fullName: user.fullName, identifier: user.identifier, email: user.email || '', role }
      persistMockSession(safeUser)
      return { success: true, user: safeUser, token: 'demo-token' }
    }

    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    })
    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      throw new Error(data.message || (language === 'en' ? 'Could not sign in.' : 'تعذر تسجيل الدخول.'))
    }

    if (data.user) localStorage.setItem('user', JSON.stringify(data.user))
    if (data.token) localStorage.setItem('token', data.token)
    return data
  },

  async createAdmin({ fullName, identifier, password, language = 'ar' }) {
    if (!USE_MOCK) {
      const res = await fetch(ADMIN_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify({ fullName, email: identifier, password, role: 'admin' }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || (language === 'en' ? 'Could not create admin account.' : 'تعذر إنشاء حساب الأدمن.'))
      return data
    }

    await wait(250)
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null')
    if (!currentUser || currentUser.role !== 'admin') {
      throw new Error(language === 'en' ? 'Only an admin can create another admin.' : 'لا يمكن إضافة أدمن إلا من حساب أدمن.')
    }

    const normalizedIdentifier = normalizeIdentifier(identifier)
    const users = readMockUsers()
    if (users.some((user) => normalizeIdentifier(user.identifier) === normalizedIdentifier)) {
      throw new Error(language === 'en' ? 'This email is already registered.' : 'هذا البريد الإلكتروني مسجل بالفعل.')
    }

    const user = {
      fullName: String(fullName ?? '').trim(),
      identifier: normalizedIdentifier,
      email: normalizedIdentifier,
      passwordHash: await hashPassword(password),
      role: 'admin',
    }
    users.push(user)
    localStorage.setItem('users', JSON.stringify(users))
    recordAdminActivity(`تمت إضافة الأدمن ${user.fullName}.`, `Administrator ${user.fullName} was added.`)
    return { success: true, user: { fullName: user.fullName, identifier: user.identifier, email: user.email, role: user.role } }
  },


  // نسيت كلمة السر
  async forgotPassword({ email }) {
    if (USE_MOCK) {
      await wait(600)
      return { message: 'تم إرسال الرمز' }
    }

    const res = await fetch(`${API_URL}/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.message || 'تعذر إرسال رمز استعادة كلمة السر')
    }

    return data
  },


  // التحقق من رمز الاستعادة
  async verifyCode({ email, code }) {
    if (USE_MOCK) {
      await wait(600)
      if (code !== '123456') {
        throw new Error('رمز التحقق غير صحيح (الرمز التجريبي: 123456)')
      }
      return { message: 'تم التحقق' }
    }

    const res = await fetch(`${API_URL}/verify-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    })

    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      throw new Error(data.message || 'رمز التحقق غير صحيح')
    }

    return data
  },


  // تعيين كلمة سر جديدة
  async resetPassword({ email, code, password }) {
    if (USE_MOCK) {
      await wait(600)
      return { message: 'تم تغيير كلمة السر' }
    }

    const res = await fetch(`${API_URL}/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, password }),
    })

    const data = await res.json().catch(() => ({}))

    if (!res.ok) {
      throw new Error(data.message || 'تعذر تغيير كلمة السر')
    }

    return data
  },


  // تسجيل الخروج
  logout() {
    try {
      const user = JSON.parse(localStorage.getItem('user') || 'null')
      if (user?.role === 'admin') recordAdminActivity('تم تسجيل خروج أدمن.', 'An admin signed out.')
    } catch {
      // Ignore malformed demo session data while signing out.
    }
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    localStorage.removeItem('adminSessionExpiresAt')
  },
}
