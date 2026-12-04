import { Link } from 'react-router-dom';

export default function PageHeader({ title, to, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1>{title}</h1>
      {to && (
        <Link className="btn" to={to}>
          {action}
        </Link>
      )}
    </div>
  );
}
