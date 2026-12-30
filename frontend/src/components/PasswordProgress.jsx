import { Icon } from './Icon.jsx';

const MIN_LENGTH = 8;

// Shows the two rules the form checks: the length, and that both entries match.
// It does not claim to measure how strong a password is.
export function PasswordProgress({ password, confirmPassword }) {
  const length = Math.min(password.length, MIN_LENGTH);
  const longEnough = length === MIN_LENGTH;
  const matches = longEnough && confirmPassword === password;
  return (
    <div className="password-progress">
      <div className="password-bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${length / MIN_LENGTH})` }} />
      </div>
      <ul>
        <Rule met={longEnough}>At least 8 characters</Rule>
        <Rule met={matches}>Both passwords match</Rule>
      </ul>
    </div>
  );
}

function Rule({ met, children }) {
  return (
    <li className={met ? 'met' : undefined}>
      <Icon name={met ? 'check' : 'circle'} size={18} />
      {children}
      <span className="visually-hidden">{met ? ' (done)' : ' (not yet)'}</span>
    </li>
  );
}
