import { Icon } from './Icon.jsx';

export function Loading({ text }) {
  return (
    <p className="loading" role="status">
      <span className="spinner" aria-hidden="true" />
      {text}
    </p>
  );
}

// Grey shapes in the layout of the page that is loading.
export function LoadingCards({ text, count }) {
  return (
    <div className="loading-cards" role="status">
      <span className="visually-hidden">{text}</span>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="card skeleton" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}

const MESSAGE_ICONS = { error: 'alert', success: 'check', info: 'info' };

// type is 'error', 'success' or 'info'
export function Message({ type, children }) {
  return (
    <div className={`message message-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon name={MESSAGE_ICONS[type]} />
      <div>{children}</div>
    </div>
  );
}

export function LoadError({ error, onRetry }) {
  return (
    <Message type="error">
      <p>{error.message}</p>
      <button type="button" className="button button-secondary" onClick={onRetry}>
        Try again
      </button>
    </Message>
  );
}
