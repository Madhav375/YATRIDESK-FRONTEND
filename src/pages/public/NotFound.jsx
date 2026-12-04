import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <h1>Page not found</h1>
      <p className="mt-2 text-muted">
        The address may be wrong, or the page may have been removed.
      </p>
      <Link className="btn mt-6" to="/">
        Go to home page
      </Link>
    </div>
  );
}
