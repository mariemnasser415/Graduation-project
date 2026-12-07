import { useEffect, useRef, useState } from 'react'
import Table from '../components/Table'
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

function HistoryFilterSelect({ id, label, value, options, onChange }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const selectedOption = options.find((option) => option.value === value) ?? options[0]

  useEffect(() => {
    if (!open) return undefined

    const closeOnOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div className="history-select" ref={rootRef}>
      <button
        type="button"
        className="history-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-options`}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <span>{selectedOption.label}</span>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7 5 5 5-5" /></svg>
      </button>

      {open && (
        <div className="history-select-menu" id={`${id}-options`} role="listbox" aria-label={label}>
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              className={`history-select-option${option.value === value ? ' is-selected' : ''}`}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
            >
              <span>{option.label}</span>
              {option.value === value && <span className="history-select-check" aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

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
  const analyzedCount = rows.filter((row) => row.status === (en ? 'Analyzed' : 'تم التحليل')).length
  const averageRisk = rows.length
    ? Math.round(rows.reduce((total, row) => total + Number.parseInt(row.risk, 10), 0) / rows.length)
    : 0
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
    <div className="history-page" dir={en ? 'ltr' : 'rtl'}>
      <header className="history-header">
        <h1>{en ? 'Contract history' : 'سجل العقود'}</h1>
        <p className="history-subtitle">
          {en ? 'Review your analyzed contracts and their risk levels.' : 'راجعي العقود التي حللتيها ومستوى الخطورة لكل عقد.'}
        </p>
      </header>

      <section className="history-overview" aria-label={en ? 'History summary' : 'ملخص سجل العقود'}>
        <article className="history-stat-card">
          <span>{en ? 'Total contracts' : 'إجمالي العقود'}</span>
          <strong>{rows.length}</strong>
        </article>
        <article className="history-stat-card">
          <span>{en ? 'Analyzed' : 'تم تحليلها'}</span>
          <strong>{analyzedCount}</strong>
        </article>
        <article className="history-stat-card">
          <span>{en ? 'Average risk' : 'متوسط الخطورة'}</span>
          <strong>{averageRisk}<small>/100</small></strong>
        </article>
      </section>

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

        <HistoryFilterSelect
          id="risk-filter"
          label={en ? 'Filter by risk' : 'تصفية حسب المخاطر'}
          value={riskFilter}
          onChange={setRiskFilter}
          options={[
            { value: 'all', label: en ? 'All risk levels' : 'كل مستويات الخطورة' },
            { value: 'low', label: en ? 'Low risk' : 'خطورة منخفضة' },
            { value: 'medium', label: en ? 'Medium risk' : 'خطورة متوسطة' },
            { value: 'high', label: en ? 'High risk' : 'خطورة مرتفعة' },
          ]}
        />

        <HistoryFilterSelect
          id="status-filter"
          label={en ? 'Filter by status' : 'تصفية حسب الحالة'}
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: en ? 'All statuses' : 'كل الحالات' },
            { value: 'analyzed', label: en ? 'Analyzed' : 'تم التحليل' },
            { value: 'pending', label: en ? 'Pending' : 'قيد الانتظار' },
          ]}
        />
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
    </div>
  )
}

export default HistoryPage
