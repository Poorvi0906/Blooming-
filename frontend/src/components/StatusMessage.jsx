export function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="card" role="status">
      <p>{message}</p>
    </div>
  );
}

export function EmptyState({ message = 'No records found.' }) {
  return (
    <div className="card empty-state">
      <p>{message}</p>
    </div>
  );
}

export function ErrorAlert({ message }) {
  if (!message) return null;
  return (
    <div className="alert alert-error" role="alert">
      {message}
    </div>
  );
}

export function SuccessAlert({ message }) {
  if (!message) return null;
  return (
    <div className="alert alert-success" role="status">
      {message}
    </div>
  );
}
