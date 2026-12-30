import { Link, useNavigate } from 'react-router';
import * as api from '../services/api.js';
import { useForm } from '../hooks/useForm.js';
import { validateRegistration } from '../utils/validation.js';
import { FormField, SubmitButton } from '../components/FormField.jsx';
import { Message } from '../components/Feedback.jsx';
import { PasswordProgress } from '../components/PasswordProgress.jsx';

const EMPTY_FORM = { fullName: '', email: '', password: '', confirmPassword: '' };

export function Register() {
  const navigate = useNavigate();
  const { values, field, formProps, formError, submitting } = useForm(
    EMPTY_FORM,
    validateRegistration,
    async ({ fullName, email, password }) => {
      const { user } = await api.register({ fullName, email, password });
      navigate('/login', {
        state: { message: 'Account created. Log in to continue.', email: user.email },
      });
    },
  );

  return (
    <section className="auth-form">
      <title>Register | Student Portal</title>
      <h1>Create your account</h1>
      <p className="lead">You will add your school details after logging in.</p>
      {formError && <Message type="error">{formError}</Message>}
      <form {...formProps}>
        <FormField label="Full name" icon="user" autoComplete="name" maxLength={100} {...field('fullName')} />
        <FormField label="Email" icon="mail" type="email" autoComplete="email" maxLength={255} {...field('email')} />
        <FormField
          label="Password"
          icon="lock"
          type="password"
          autoComplete="new-password"
          {...field('password')}
        />
        <FormField
          label="Confirm password"
          icon="lock"
          type="password"
          autoComplete="new-password"
          {...field('confirmPassword')}
        />
        <PasswordProgress {...values} />
        <SubmitButton submitting={submitting} submittingText="Creating account…">
          Create account
        </SubmitButton>
      </form>
      <p className="switch">
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}
