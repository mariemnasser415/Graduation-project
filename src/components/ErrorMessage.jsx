import Button from './Button'
import './ErrorMessage.css'

function ErrorMessage({ message = 'حدث خطأ، حاول مرة أخرى', onRetry, retryLabel = 'إعادة المحاولة' }) {
  return (
    <div className="error-box">
      <p>{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  )
}

export default ErrorMessage
