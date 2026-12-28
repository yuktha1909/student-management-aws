import { Brand } from '../components/Brand.jsx';

// For screens outside the dashboard: starting up, server errors, page not found.
export function CenteredLayout({ children }) {
  return (
    <main className="centered">
      <Brand />
      {children}
    </main>
  );
}
