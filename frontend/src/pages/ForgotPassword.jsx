import { useState } from 'react';
import { Link } from 'react-router';
import * as api from '../services/api.js';
import { useForm } from '../hooks/useForm.js';
import { validateForgotPassword } from '../utils/validation.js';
import { FormField, SubmitButton } from '../components/FormField.jsx';
import { Message } from '../components/Feedback.jsx';
import { Envelope } from '../components/Envelope.jsx';
import { Reveal } from '../components/Reveal.jsx';

export function ForgotPassword() {
  const [sentMessage, setSentMessage] = useState('');
  const { field, formProps, formError, submitting } = useForm(
    { email: '' },
    validateForgotPassword,
    async ({ email }) => {
      const { message } = await api.forgotPassword(email);
      setSentMessage(message);
    },
  );

  return (
    <section className="auth-form">
      <title>Forgot password | Student Portal</title>
      <h1>Forgot your password?</h1>
      {sentMessage ? (
        <Reveal className="sent">
          <Envelope />
          <p className="lead">Check your inbox, and your spam folder too.</p>
          <Message type="success">{sentMessage} It expires in 20 minutes.</Message>
          <p className="switch">No email? Wait 5 minutes before asking for another one.</p>
        </Reveal>
      ) : (
        <>
          <p className="lead">Enter your email and we will send you a link to choose a new one.</p>
          {formError && <Message type="error">{formError}</Message>}
          <form {...formProps}>
            <FormField label="Email" icon="mail" type="email" autoComplete="email" maxLength={255} {...field('email')} />
            <SubmitButton submitting={submitting} submittingText="Sending…">
              Send reset link
            </SubmitButton>
          </form>
        </>
      )}
      <p className="switch">
        <Link to="/login">Back to log in</Link>
      </p>
    </section>
  );
}
