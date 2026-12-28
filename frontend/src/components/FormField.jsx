import { useState } from 'react';
import { Icon } from './Icon.jsx';

// A label, an input or dropdown with an icon, and its error message.
// Pass <option> elements as children to get a dropdown.
export function FormField({ label, icon, hint, error, name, type, children, ...inputProps }) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const Control = children ? 'select' : 'input';
  const isPassword = type === 'password';
  const noteId = `${name}-note`;
  const note = error ?? hint;

  return (
    <div className={error ? 'field field-invalid' : 'field'}>
      <label htmlFor={name}>{label}</label>
      <div className="control">
        <Icon name={icon} />
        <Control
          id={name}
          name={name}
          type={isPassword && passwordVisible ? 'text' : type}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={note ? noteId : undefined}
          {...inputProps}
        >
          {children}
        </Control>
        {isPassword && (
          <button
            type="button"
            className="show-password"
            aria-label={`${passwordVisible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            onClick={() => setPasswordVisible((visible) => !visible)}
          >
            <Icon name={passwordVisible ? 'eyeOff' : 'eye'} />
          </button>
        )}
      </div>
      {note && (
        <p id={noteId} className="field-note">
          {note}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({ submitting, submittingText, children }) {
  return (
    <button type="submit" className="button button-primary" disabled={submitting}>
      {submitting ? (
        <>
          <span className="spinner spinner-light" aria-hidden="true" />
          {submittingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
