import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { useOneTimeState } from '../hooks/useOneTimeState.js';
import { validateLogin } from '../utils/validation.js';
import { FormField, SubmitButton } from '../components/FormField.jsx';
import { Message } from '../components/Feedback.jsx';

export function Login() {
  const { login, sessionExpired } = useAuth();
  const { message, email = '' } = useOneTimeState(); // sent by the Register page
  // After a successful login, GuestRoute moves the student to their profile.
  const { field, formProps, formError, submitting } = useForm(
    { email, password: '' },
    validateLogin,
    login,
  );

  return (
    <section className="auth-form">
      <title>Log in | Student Portal</title>
      <h1>Welcome back</h1>
      <p className="lead">Log in to view your student profile.</p>
      {message && !formError && <Message type="success">{message}</Message>}
      {sessionExpired && !formError && (
        <Message type="info">Your session has expired. Please log in again.</Message>
      )}
      {formError && <Message type="error">{formError}</Message>}
      <form {...formProps}>
        <FormField label="Email" icon="mail" type="email" autoComplete="email" {...field('email')} />
        <FormField
          label="Password"
          icon="lock"
          type="password"
          autoComplete="current-password"
          {...field('password')}
        />
        <p className="forgot">
          <Link to="/forgot-password">Forgot password?</Link>
        </p>
        <SubmitButton submitting={submitting} submittingText="Logging in…">
          Log in
        </SubmitButton>
      </form>
      <p className="switch">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </section>
  );
}
