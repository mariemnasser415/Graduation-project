import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addNotification } from '../Services/notifications'
import { useLanguage } from '../LanguageContext'
import './ContractUploadPage.css'

const MAX_FILE_SIZE = 10 * 1024 * 1024

function ContractUploadPage({ onAnalyze }) {
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')

  const inputRef = useRef(null)
  const navigate = useNavigate()
  const { language } = useLanguage()
  const en = language === 'en'

  const isPdf = file
    ? file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
    : false

  const isTxt = file
    ? file.type === 'text/plain' || /\.txt$/i.test(file.name)
    : false

  const canPreview = isPdf || isTxt

  useEffect(() => {
    if (!file || !canPreview) {
      setPreviewUrl('')
      return undefined
    }

    const previewFile = isTxt
      ? new Blob([file], { type: 'text/plain' })
      : file

    const url = URL.createObjectURL(previewFile)
    setPreviewUrl(url)

    return () => URL.revokeObjectURL(url)
  }, [file, canPreview, isTxt])

  function selectFile(selectedFile) {
    if (!selectedFile) return

    setError('')
    setNotice('')

    const hasSupportedExtension = /\.(pdf|docx|txt)$/i.test(selectedFile.name)
    const supportedMimeTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      '',
    ]

    if (!hasSupportedExtension || !supportedMimeTypes.includes(selectedFile.type)) {
      setFile(null)
      setError(en ? 'Unsupported file type. Choose a PDF, DOCX, or TXT file.' : 'نوع الملف غير مدعوم. اختر ملف PDF أو DOCX أو TXT.')
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    if (selectedFile.size === 0) {
      setFile(null)
      setError(en ? 'The file is empty. Choose a file that contains data.' : 'الملف فارغ. اختاري ملفًا يحتوي على بيانات.')
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null)
      setError(en ? 'The file is larger than 10 MB. Choose a smaller file.' : 'حجم الملف أكبر من 10 ميجابايت. اختر ملفًا أصغر.')
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    setFile(selectedFile)
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsDragging(false)
    selectFile(event.dataTransfer.files?.[0])
  }

  async function handleAnalyze() {
    if (!file) return

    setError('')
    setNotice('')

    // الصفحة غير مربوطة بخدمة التحليل بعد
    if (!onAnalyze) {
      addNotification(en ? `Contract "${file.name}" selected for analysis.` : `تم اختيار العقد "${file.name}" للتحليل.`)
      setNotice(en ? 'The contract was saved. Analysis will be available when the analysis service is connected.' : 'تم تسجيل العقد. سيتم تحليله عند ربط خدمة التحليل.')
      navigate('/analysis-results', {
        state: { fileName: file.name },
      })
      return
    }

    try {
      setIsAnalyzing(true)
      await onAnalyze(file)

      addNotification(en ? `Contract "${file.name}" analyzed successfully.` : `اكتمل تحليل العقد "${file.name}" بنجاح.`)
      setNotice(en ? 'Contract analysis completed successfully.' : 'اكتمل تحليل العقد بنجاح.')
    } catch (err) {
      setError(err.message || (en ? 'Could not analyze the file. Please try again.' : 'تعذر تحليل الملف. حاول مرة أخرى.'))
    } finally {
      setIsAnalyzing(false)
    }
  }

  function removeFile() {
    setFile(null)
    setError('')
    setNotice('')

    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  return (
    <main className="contract-upload-page" dir={en ? 'ltr' : 'rtl'}>
      <header className="upload-page-header">
        <p className="upload-eyebrow">LegalLens AI</p>
        <h1>{en ? 'Upload and analyze a contract' : 'ارفع عقدك وحلّله'}</h1>
        <p className="upload-description">
          {en ? 'Upload a copy of your contract to review its terms and spot points that may need attention.' : 'ارفع نسخة العقد لمراجعة البنود واكتشاف النقاط التي تستحق انتباهك.'}
        </p>
      </header>

      <section className="upload-card">
        <div className="upload-section-title">
          <span className="upload-step">1</span>
          <div>
            <h2>{en ? 'Choose a contract file' : 'اختيار ملف العقد'}</h2>
            <p>{en ? 'Supported formats: PDF, DOCX, and TXT. Maximum size: 10 MB.' : 'الصيغ المدعومة PDF وDOCX وTXT، بحد أقصى 10 ميجابايت'}</p>
          </div>
        </div>

        <input
          ref={inputRef}
          className="upload-file-input"
          type="file"
          accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          onChange={(event) => selectFile(event.target.files?.[0])}
        />

        <div
          className={`upload-dropzone ${isDragging ? 'is-dragging' : ''}`}
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              inputRef.current?.click()
            }
          }}
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <div className="upload-cloud-icon" aria-hidden="true">
            <svg viewBox="0 0 100 78" fill="none">
              <path d="M25 57h48a15 15 0 0 0 1-30 24 24 0 0 0-45-4A17 17 0 0 0 25 57Z" className="upload-illustration-cloud" />
              <path d="M37 33h19v30H37zM37 33l7-8h19v30h-7" className="upload-illustration-paper" />
              <path d="M42 41h10m-10 6h10m-10 6h6" className="upload-illustration-lines" />
              <path d="M72 17v15m-6-6 6-6 6 6" className="upload-illustration-arrow" />
              <path d="M17 65h67" className="upload-illustration-ground" />
            </svg>
          </div>

          <strong>{en ? 'Drag and drop your file here' : 'اسحب الملف وأفلته هنا'}</strong>
          <span className="upload-or">{en ? 'or' : 'أو'}</span>

          <button
            className="upload-browse-button"
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              inputRef.current?.click()
            }}
          >
            {en ? 'Browse files' : 'تصفّح الملفات'}
          </button>

          <small>{en ? 'PDF, DOCX, or TXT · up to 10 MB' : 'PDF أو DOCX أو TXT · حتى 10 ميجابايت'}</small>
        </div>

        {file && (
          <div className="upload-selected-file">
            <div className="upload-file-badge">
              {isPdf ? 'PDF' : isTxt ? 'TXT' : 'DOCX'}
            </div>

            <div className="upload-file-info">
              <strong>{file.name}</strong>
              <span>{(file.size / (1024 * 1024)).toFixed(2)} {en ? 'MB' : 'ميجابايت'}</span>
            </div>

            <button
              className="upload-remove-button"
              type="button"
              onClick={removeFile}
            >
              {en ? 'Remove' : 'إزالة'}
            </button>
          </div>
        )}

        {file && canPreview && previewUrl && (
          <div className="upload-preview">
            <div className="upload-preview-header">
              <strong>{en ? 'Contract preview' : 'معاينة العقد'}</strong>
              <a href={previewUrl} target="_blank" rel="noreferrer">
                {en ? 'Open file in a new tab ↗' : 'فتح الملف في نافذة جديدة ↗'}
              </a>
            </div>

            <iframe
              className="upload-pdf-frame"
              src={previewUrl}
              title={en ? `Preview ${file.name}` : `معاينة ${file.name}`}
            />
          </div>
        )}

        {file && !canPreview && (
          <div className="upload-docx-note">
            {en ? 'Word file selected. A preview will be available after it is sent to the analysis service.' : 'تم اختيار ملف Word. ستظهر المعاينة بعد إرساله إلى خدمة التحليل.'}
          </div>
        )}

        {error && (
          <div className="upload-message upload-error" role="alert">
            {error}
          </div>
        )}

        {notice && (
          <div className="upload-message upload-success" role="status">
            {notice}
          </div>
        )}

        <div className="upload-submit-area">
          <button
            className={`upload-analyze-button${isAnalyzing ? ' is-loading' : ''}`}
            type="button"
            disabled={!file || isAnalyzing}
            aria-busy={isAnalyzing}
            onClick={handleAnalyze}
          >
            {isAnalyzing ? (en ? 'Analyzing contract...' : 'جارٍ تحليل العقد...') : (en ? 'Start analysis' : 'ابدأ التحليل')}
            {!isAnalyzing && <span aria-hidden="true">←</span>}
          </button>

          {isAnalyzing && (
            <div className="upload-analysis-progress" role="status" aria-live="polite">
              <span className="upload-analysis-progress-label">
                {en ? 'Reviewing your contract…' : 'جارٍ مراجعة عقدك…'}
              </span>
              <span
                className="upload-analysis-progress-track"
                role="progressbar"
                aria-label={en ? 'Contract analysis in progress' : 'تحليل العقد جارٍ'}
              >
                <span className="upload-analysis-progress-fill" />
              </span>
            </div>
          )}

          <p>{en ? 'Choose a clear and complete copy of the contract.' : 'تأكد من اختيار نسخة واضحة وكاملة من العقد.'}</p>
        </div>
      </section>
    </main>
  )
}

export default ContractUploadPage
