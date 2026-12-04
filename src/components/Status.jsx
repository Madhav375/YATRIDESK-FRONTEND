import { Link } from 'react-router-dom';
import { capitalise } from '../utils/format.js';

export function Loading() {
  return <p className="py-12 text-center text-muted">Loading...</p>;
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn-light mt-3" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function Empty({ message, to, action }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-white p-8 text-center">
      <p className="text-muted">{message}</p>
      {to && (
        <Link className="btn mt-4" to={to}>
          {action}
        </Link>
      )}
    </div>
  );
}

const TONES = {
  confirmed: 'bg-green-100 text-green-800',
  completed: 'bg-sky-100 text-sky-800',
  paid: 'bg-green-100 text-green-800',
  published: 'bg-green-100 text-green-800',
  active: 'bg-green-100 text-green-800',
  pending: 'bg-amber-100 text-amber-900',
  unpaid: 'bg-amber-100 text-amber-900',
  draft: 'bg-slate-200 text-slate-700',
  refunded: 'bg-slate-200 text-slate-700',
  cancelled: 'bg-red-100 text-red-800',
  rejected: 'bg-red-100 text-red-800',
  failed: 'bg-red-100 text-red-800',
  deactivated: 'bg-red-100 text-red-800',
};

export function Badge({ value }) {
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-sm font-semibold ${TONES[value] || ''}`}
    >
      {capitalise(value)}
    </span>
  );
}

// Wraps a page section with the three states every request can be in.
export function Loader({ request, children }) {
  if (request.error) return <ErrorBox message={request.error} onRetry={request.reload} />;
  if (!request.data) return <Loading />;
  return children(request.data);
}
