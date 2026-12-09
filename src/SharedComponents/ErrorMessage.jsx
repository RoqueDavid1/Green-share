export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      style={{
        background: '#fdecea',
        color: '#8a1c13',
        border: '1px solid #f5c2bd',
        borderRadius: 6,
        padding: '0.75rem 1rem',
        margin: '1rem 0',
      }}
    >
      <p style={{ margin: 0 }}>{message}</p>
      {onRetry && (
        <button onClick={onRetry} style={{ marginTop: '0.5rem' }}>
          Try again
        </button>
      )}
    </div>
  );
}