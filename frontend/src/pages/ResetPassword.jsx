import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import * as api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { validateNewPassword } from '../utils/validation.js';
import { FormField, SubmitButton } from '../components/FormField.jsx';
import { Message } from '../components/Feedback.jsx';
import { PasswordProgress } from '../components/PasswordProgress.jsx';

export function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const { status, logout } = useAuth();
  // The email link ends with #token=... Browsers never send this part to a server.
  const [token] = useState(() => new URLSearchParams(location.hash.slice(1)).get('token'));

  // Take the token out of the address bar and the browser history.
  useEffect(() => {
    if (location.hash) navigate(location.pathname, { replace: true });
  }, [location, navigate]);

  const { values, field, formProps, formError, submitting } = useForm(
    { password: '', confirmPassword: '' },
    validateNewPassword,
    async ({ password }) => {
      await api.resetPassword(token, password);
      // Someone may still be logged in on this browser, perhaps to another account.
      if (status === 'loggedIn') await logout().catch(() => {});
      navigate('/login', { state: { message: 'Password changed. Log in with your new password.' } });
    },
  );

  return (
    <section className="auth-form">
      <title>Reset password | Student Portal</title>
      <h1>Choose a new password</h1>
      {token ? (
        <>
          <p className="lead">You will use it the next time you log in.</p>
          {formError && <Message type="error">{formError}</Message>}
          <form {...formProps}>
            <FormField
              label="New password"
              icon="lock"
              type="password"
              autoComplete="new-password"
              {...field('password')}
            />
            <FormField
              label="Confirm new password"
              icon="lock"
              type="password"
              autoComplete="new-password"
              {...field('confirmPassword')}
            />
            <PasswordProgress {...values} />
            <SubmitButton submitting={submitting} submittingText="Saving…">
              Change password
            </SubmitButton>
          </form>
        </>
      ) : (
        <Message type="error">Open this page with the link from your email.</Message>
      )}
      <p className="switch">
        Link not working? <Link to="/forgot-password">Request a new one</Link>
      </p>
    </section>
  );
}
