import Table from '../components/Table'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'
import { useLanguage } from '../LanguageContext'

const arabicColumns = [
  { key: 'title', label: 'العقد' },
  { key: 'status', label: 'الحالة' },
  { key: 'risk', label: 'الخطورة' },
]

const arabicRows = [
  { id: 1, title: 'عقد إيجار شقة', status: 'تم التحليل', risk: '20/100' },
  { id: 2, title: 'عقد إيجار عقار', status: 'تم التحليل', risk: '45/100' },
]

function HistoryPage() {
  const { language } = useLanguage()
  const en = language === 'en'
  const columns = en
    ? [{ key: 'title', label: 'Contract' }, { key: 'status', label: 'Status' }, { key: 'risk', label: 'Risk' }]
    : arabicColumns
  const rows = en
    ? [{ id: 1, title: 'Apartment lease', status: 'Analyzed', risk: '20/100' }, { id: 2, title: 'Property lease', status: 'Analyzed', risk: '45/100' }]
    : arabicRows
  return (
    <div dir={en ? 'ltr' : 'rtl'}>
      <h2 style={{ marginBottom: 16 }}>{en ? 'Contract history' : 'سجل العقود'}</h2>
      <Table columns={columns} rows={rows} />
      <Spinner text={en ? 'Loading...' : 'جارٍ التحميل...'} />
      <ErrorMessage message={en ? 'Something went wrong. Please try again.' : undefined} retryLabel={en ? 'Try again' : 'إعادة المحاولة'} onRetry={() => alert(en ? 'Try again' : 'إعادة المحاولة')} />
    </div>
  )
}

export default HistoryPage
