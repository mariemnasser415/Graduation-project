import { useState } from 'react'
import Table from '../components/Table'
import Spinner from '../components/Spinner'
import ErrorMessage from '../components/ErrorMessage'
import { useLanguage } from '../LanguageContext'
import EmptyState from '../components/EmptyState'
import './HistoryPage.css'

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
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const columns = en
    ? [{ key: 'title', label: 'Contract' }, { key: 'status', label: 'Status' }, { key: 'risk', label: 'Risk' }]
    : arabicColumns
  const rows = en
    ? [{ id: 1, title: 'Apartment lease', status: 'Analyzed', risk: '20/100' }, { id: 2, title: 'Property lease', status: 'Analyzed', risk: '45/100' }]
    : arabicRows
  const filteredRows = rows.filter((row) => {
    const matchesSearch = `${row.title} ${row.status}`.toLowerCase().includes(search.trim().toLowerCase())
    const riskScore = Number.parseInt(row.risk, 10)
    const matchesRisk = riskFilter === 'all'
      || (riskFilter === 'low' && riskScore < 30)
      || (riskFilter === 'medium' && riskScore >= 30 && riskScore < 60)
      || (riskFilter === 'high' && riskScore >= 60)
    const matchesStatus = statusFilter === 'all'
      || (statusFilter === 'analyzed' && row.status === (en ? 'Analyzed' : 'تم التحليل'))
      || (statusFilter === 'pending' && row.status !== (en ? 'Analyzed' : 'تم التحليل'))

    return matchesSearch && matchesRisk && matchesStatus
  })

  return (
    <div dir={en ? 'ltr' : 'rtl'}>
      <h2 style={{ marginBottom: 16 }}>{en ? 'Contract history' : 'سجل العقود'}</h2>
      <div className="history-tools">
        <label className="history-search">
          <span className="sr-only">{en ? 'Search contracts' : 'ابحثي في العقود'}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={en ? 'Search contracts...' : 'ابحثي باسم العقد...'}
          />
        </label>

        <label className="history-filter">
          <span className="sr-only">{en ? 'Filter by risk' : 'تصفية حسب المخاطر'}</span>
          <select value={riskFilter} onChange={(event) => setRiskFilter(event.target.value)}>
            <option value="all">{en ? 'All risk levels' : 'كل مستويات الخطورة'}</option>
            <option value="low">{en ? 'Low risk' : 'خطورة منخفضة'}</option>
            <option value="medium">{en ? 'Medium risk' : 'خطورة متوسطة'}</option>
            <option value="high">{en ? 'High risk' : 'خطورة مرتفعة'}</option>
          </select>
        </label>

        <label className="history-filter">
          <span className="sr-only">{en ? 'Filter by status' : 'تصفية حسب الحالة'}</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">{en ? 'All statuses' : 'كل الحالات'}</option>
            <option value="analyzed">{en ? 'Analyzed' : 'تم التحليل'}</option>
            <option value="pending">{en ? 'Pending' : 'قيد الانتظار'}</option>
          </select>
        </label>
      </div>

      <p className="history-result-count">
        {en ? `${filteredRows.length} contracts` : `${filteredRows.length} عقود`}
      </p>

      {filteredRows.length ? (
        <Table
          columns={columns}
          rows={filteredRows}
          renderCell={(column, row) => column.key === 'status'
            ? <span className="history-status-chip"><i aria-hidden="true">✓</i>{row.status}</span>
            : row[column.key]}
        />
      ) : (
        <EmptyState
          kind="document"
          title={en ? 'No matching contracts' : 'لا توجد عقود مطابقة'}
          description={en ? 'Try another search term or filter.' : 'جرّبي البحث بكلمة أخرى أو غيّري عوامل التصفية.'}
        />
      )}
      <Spinner text={en ? 'Loading...' : 'جارٍ التحميل...'} />
      <ErrorMessage
        message={en ? 'Something went wrong. Please try again.' : undefined}
        retryLabel={en ? 'Try again' : 'إعادة المحاولة'}
        onRetry={() => alert(en ? 'Try again' : 'إعادة المحاولة')}
      />
    </div>
  )
}

export default HistoryPage
