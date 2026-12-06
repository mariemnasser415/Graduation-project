import './SkeletonLoader.css'

function SkeletonLoader({ variant = 'card', rows = 3, label = 'Loading content' }) {
  return (
    <div className={`skeleton-loader skeleton-loader-${variant}`} role="status" aria-label={label}>
      {variant === 'table'
        ? Array.from({ length: rows }, (_, index) => (
            <div className="skeleton-table-row" key={index} aria-hidden="true">
              <span /><span /><span />
            </div>
          ))
        : variant === 'response'
          ? <div className="skeleton-response-lines" aria-hidden="true"><span /><span /><span /></div>
          : Array.from({ length: rows }, (_, index) => (
              <div className="skeleton-card-row" key={index} aria-hidden="true">
                <span className="skeleton-avatar" />
                <span className="skeleton-card-lines"><i /><i /><i /></span>
                <span className="skeleton-pill" />
              </div>
            ))}
    </div>
  )
}

export default SkeletonLoader
