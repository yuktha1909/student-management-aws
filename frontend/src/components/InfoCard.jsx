import { Icon } from './Icon.jsx';

export function InfoCard({ title, icon, className = '', children }) {
  return (
    <section className={`card info-card ${className}`}>
      <h2>
        <span className="icon-tile">
          <Icon name={icon} />
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

// Use inside <dl className="details">.
export function Detail({ icon, label, children }) {
  return (
    <div>
      <dt>
        <Icon name={icon} size={18} />
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}
