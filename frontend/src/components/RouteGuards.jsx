import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

// <Outlet /> is where the requested page appears if access is allowed.
// These guards are for convenience. The real protection is in the backend.

export function ProtectedRoute() {
  const { status } = useAuth();
  return status === 'loggedIn' ? <Outlet /> : <Navigate to="/login" replace />;
}

// Login and registration make no sense for someone already logged in.
export function GuestRoute() {
  const { status } = useAuth();
  return status === 'guest' ? <Outlet /> : <Navigate to="/profile" replace />;
}
