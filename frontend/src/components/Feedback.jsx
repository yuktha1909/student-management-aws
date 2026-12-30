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
export function ProfileSkeleton({ text }) {
  return (
    <div role="status">
      <span className="visually-hidden">{text}</span>
      <div className="page" aria-hidden="true">
        <div className="welcome welcome-loading" />
        <div className="profile-grid">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    </div>
  );
}

export function FormSkeleton({ text }) {
  return (
    <div role="status">
      <span className="visually-hidden">{text}</span>
      <div className="form-grid" aria-hidden="true">
        <SkeletonCard lines={8} />
        <div className="preview" />
      </div>
    </div>
  );
}

function SkeletonCard({ lines = 3 }) {
  return (
    <div className="card skeleton">
      {Array.from({ length: lines }, (_, index) => (
        <span key={index} />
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
