import { Link } from 'react-router';

export function NotFound() {
  return (
    <div className="wrap missing">
      <h1>This page isn’t on the plate</h1>
      <p className="lede">The link may be old or mistyped.</p>
      <Link className="button" to="/">Go to the home page</Link>
    </div>
  );
}
