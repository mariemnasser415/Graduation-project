import './Spinner.css'

function Spinner({ text = 'جارٍ التحميل...' }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true">
        <span />
      </div>
      <p>{text}</p>
    </div>
  )
}

export default Spinner
