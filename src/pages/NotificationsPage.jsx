import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getNotifications, markNotificationsRead } from '../Services/notifications'
import { useLanguage } from '../LanguageContext'
import EmptyState from '../components/EmptyState'
import './Common.css'
import './NotificationsPage.css'

const oldArabicNotifications = {
  'تم حفظ بيانات المؤجر بنجاح.': 'Landlord details saved successfully.',
  'تم حفظ بيانات المستأجر بنجاح.': 'Tenant details saved successfully.',
  'تم حفظ بيانات طرفي العقد بنجاح.': 'Contract party details saved successfully.',
  'تم حفظ بنود العقد بنجاح.': 'Contract terms saved successfully.',
  'بدأتِ خطوات إعادة تعيين كلمة السر.': 'Password reset started.',
  'تم تسجيل الدخول بنجاح.': 'Signed in successfully.',
  'بدأتِ تعديل بيانات الملف الشخصي.': 'Profile editing started.',
  'تم تعديل بياناتك بنجاح.': 'Your profile was updated.',
  'تم إنشاء حسابك بنجاح.': 'Your account has been created.',
  'تم تغيير كلمة السر بنجاح.': 'Password changed successfully.',
  'تم التحقق من الرمز بنجاح.': 'Code verified successfully.',
  'تم إدخال رمز التحقق والانتقال لإعادة تعيين كلمة السر.': 'Verification code entered. You can now reset your password.',
  'تم طلب إعادة إرسال رمز التحقق.': 'A new verification code was requested.',
  'تم إنشاء محادثة جديدة مع المساعد الذكي.': 'A new assistant chat was created.',
  'تم تعديل اسم المحادثة.': 'Chat name updated.',
  'تم حذف المحادثة.': 'Chat deleted.',
  'تم تثبيت المحادثة.': 'Chat pinned.',
  'تم إلغاء تثبيت المحادثة.': 'Chat unpinned.',
  'تم إرسال سؤالك إلى المساعد الذكي.': 'Your question was sent to the assistant.',
  'تم تسجيل خروجك بنجاح.': 'You have been logged out successfully.',
}

const oldEnglishNotifications = Object.fromEntries(
  Object.entries(oldArabicNotifications).map(([arabic, english]) => [english, arabic]),
)

function getNotificationMessage(message, isEnglish) {
  if (isEnglish && oldArabicNotifications[message]) return oldArabicNotifications[message]
  if (!isEnglish && oldEnglishNotifications[message]) return oldEnglishNotifications[message]

  if (isEnglish) {
    const selected = message.match(/^تم اختيار العقد "(.+)" للتحليل\.?$/)
    if (selected) return `Contract "${selected[1]}" selected for analysis.`

    const completed = message.match(/^(?:اكتمل تحليل العقد|تم تحليل العقد) "(.+)" بنجاح\.?$/)
    if (completed) return `Contract analysis completed for "${completed[1]}".`
  } else {
    const selected = message.match(/^Contract "(.+)" selected for analysis\.?$/)
    if (selected) return `تم اختيار العقد "${selected[1]}" للتحليل.`

    const analyzed = message.match(/^Contract "(.+)" analyzed successfully\.?$/)
    if (analyzed) return `تم تحليل العقد "${analyzed[1]}" بنجاح.`

    const results = message.match(/^Contract analysis completed for "(.+)"\.?$/)
    if (results) return `اكتمل تحليل العقد "${results[1]}" بنجاح.`
  }

  return message
}

function NotificationsPage() {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const en = language === 'en'
  const [notifications, setNotifications] = useState(getNotifications)

  useEffect(() => {
    const updateNotifications = () => {
      setNotifications(getNotifications())
    }

    window.addEventListener('notifications-updated', updateNotifications)
    markNotificationsRead()
    updateNotifications()

    return () => {
      window.removeEventListener('notifications-updated', updateNotifications)
    }
  }, [])

  return (
    <main className="app-page notifications-screen" dir={en ? 'ltr' : 'rtl'}>
      <section className="app-container">
        <header className="app-header">
          <button
            className="back-btn"
            type="button"
            onClick={() => navigate('/setting')}
            aria-label={en ? 'Back to settings' : 'رجوع للإعدادات'}
          >
            ‹
          </button>

          <h1 className="app-title">{en ? 'Notifications' : 'الإشعارات'}</h1>
        </header>

        <h2 className="notifications-history-title">{en ? 'Recent notifications' : 'آخر الإشعارات'}</h2>

        <div className="card notifications-history">
          {notifications.length === 0 ? (
            <EmptyState
              kind="notifications"
              title={en ? 'No notifications yet' : 'لا توجد إشعارات حتى الآن'}
              description={en ? 'Updates about your contracts and account will appear here.' : 'هتظهر هنا تحديثات العقود والحساب.'}
            />
          ) : (
            notifications.map((item) => (
              <article className="notification-item" key={item.id}>
                <p
                  dir="auto"
                  lang={/[\u0600-\u06FF]/.test(getNotificationMessage(item.message, en)) ? 'ar' : 'en'}
                >
                  {getNotificationMessage(item.message, en)}
                </p>
                <time dir="auto">
                  {new Date(item.date).toLocaleString(en ? 'en-US' : 'ar-EG')}
                </time>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  )
}

export default NotificationsPage
