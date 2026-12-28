import { Link } from 'react-router';

export function Brand() {
  return (
    <Link to="/" className="brand">
      <img src="/icon.svg" alt="" width="36" height="36" />
      Student Portal
    </Link>
  );
}
