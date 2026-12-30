import { useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router';
import { useAuth } from './context/AuthContext.jsx';
import { LoadError, Loading } from './components/Feedback.jsx';
import { NotFoundSun } from './components/NotFoundSun.jsx';
import { GuestRoute, ProtectedRoute } from './components/RouteGuards.jsx';
import { AuthLayout } from './layouts/AuthLayout.jsx';
import { CenteredLayout } from './layouts/CenteredLayout.jsx';
import { DashboardLayout } from './layouts/DashboardLayout.jsx';
import { Register } from './pages/Register.jsx';
import { Login } from './pages/Login.jsx';
import { ForgotPassword } from './pages/ForgotPassword.jsx';
import { ResetPassword } from './pages/ResetPassword.jsx';
import { CreateProfile } from './pages/CreateProfile.jsx';
import { EditProfile } from './pages/EditProfile.jsx';
import { ViewProfile } from './pages/ViewProfile.jsx';

export function App() {
  const { status, retry } = useAuth();
  const { pathname } = useLocation();

  // Start each page from the top, as a normal page load would.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Wait until we know whether the student is logged in before choosing a page.
  if (status === 'loading') {
    return (
      <CenteredLayout>
        <Loading text="Loading…" />
      </CenteredLayout>
    );
  }
  if (status === 'error') {
    const error = { message: 'The server is unavailable. Please try again shortly.' };
    return (
      <CenteredLayout>
        <LoadError error={error} onRetry={retry} />
      </CenteredLayout>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/profile" replace />} />
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
      </Route>
      {/* Works even if someone is already logged in on this browser. */}
      <Route element={<AuthLayout />}>
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/profile/new" element={<CreateProfile />} />
          <Route path="/profile/edit" element={<EditProfile />} />
          <Route path="/profile" element={<ViewProfile />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}

function PageNotFound() {
  return (
    <CenteredLayout>
      <title>Page not found | Student Portal</title>
      <NotFoundSun />
      <h1>Page not found</h1>
      <p className="lead">There is nothing at this address.</p>
      <Link to="/" className="button button-primary">
        Go to the home page
      </Link>
    </CenteredLayout>
  );
}
