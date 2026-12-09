export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div role="status" aria-live="polite" style={{ textAlign: 'center', padding: '2rem' }}>
      <div
        style={{
          width: 36,
          height: 36,
          margin: '0 auto 0.75rem',
          border: '4px solid #d9e8dc',
          borderTopColor: '#2e7d32',
          borderRadius: '50%',
          animation: 'gs-spin 0.8s linear infinite',
        }}
      />
      <p>{message}</p>
      <style>{`@keyframes gs-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}