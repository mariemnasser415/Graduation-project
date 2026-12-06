import { useNavigate } from 'react-router-dom'
import { addNotification } from '../Services/notifications'
import { useLanguage } from '../LanguageContext'
import './Common.css'
import './ProfilePage.css'

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || {}
  } catch {
    return {}
  }
}

function ProfilePage() {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const en = language === 'en'
  const user = getUser()

  const fullName = user.fullName || user.name || (en ? 'New user' : 'مستخدم جديد')
  const initials = fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('')
  const email =
    user.email || (user.identifier?.includes('@') ? user.identifier : '')

  const details = [
    { label: en ? 'Gender' : 'النوع', value: en ? ({ 'أنثى': 'Female', 'ذكر': 'Male', 'أفضل عدم التحديد': 'Prefer not to say' }[user.gender] || user.gender || 'Not provided') : (user.gender || 'غير مضاف') },
    { label: en ? 'Date of birth' : 'تاريخ الميلاد', value: user.birthDate || (en ? 'Not provided' : 'غير مضاف') },
    { label: en ? 'Country' : 'البلد', value: user.country || (en ? 'Not provided' : 'غير مضاف') },
    { label: en ? 'Age' : 'العمر', value: user.age || (en ? 'Not provided' : 'غير مضاف') },
    { label: en ? 'Phone number' : 'رقم الهاتف', value: user.phone || (en ? 'Not provided' : 'غير مضاف'), dir: 'ltr' },
  ]

  function handleEditClick() {
    addNotification(en ? 'Profile editing started.' : 'بدأتِ تعديل بيانات الملف الشخصي.')
    navigate('/profile/edit')
  }

  return (
    <main className="app-page profile-screen" dir={en ? 'ltr' : 'rtl'}>
      <section className="app-container">
        <header className="app-header">
          <h1 className="app-title">{en ? 'Profile' : 'الملف الشخصي'}</h1>
        </header>

        <div className="profile-summary card">
          <div className="profile-identity">
            <div className="profile-avatar" aria-hidden="true">
              {initials}
            </div>

            <div className="profile-identity-text">
              <h2>{fullName}</h2>
              <p className="profile-email" dir="ltr">
                {email || (en ? 'Email not provided' : 'البريد الإلكتروني غير مضاف')}
              </p>
            </div>
          </div>

          <section className="profile-details" aria-label={en ? 'Personal details' : 'البيانات الشخصية'}>
            {details.map((item) => (
              <div className="profile-detail" key={item.label}>
                <span>{item.label}</span>
                <strong dir={item.dir || 'rtl'}>{item.value}</strong>
              </div>
            ))}
          </section>

          <button
            className="btn btn-primary profile-edit-button"
            type="button"
            onClick={handleEditClick}
          >
            {en ? 'Edit profile' : 'تعديل البيانات'}
          </button>
        </div>
      </section>
    </main>
  )
}

export default ProfilePage
