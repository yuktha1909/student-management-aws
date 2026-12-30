import { Outlet, useLocation } from 'react-router';
import { Brand } from '../components/Brand.jsx';
import { Landscape } from '../components/Landscape.jsx';
import { Reveal } from '../components/Reveal.jsx';

// How far the sun has risen on each page. It glides when the page changes.
const SUN_HEIGHT = {
  '/login': 0.5,
  '/register': 1,
  '/forgot-password': 0.1,
  '/reset-password': 0.75,
};

// A landscape with the form on a sheet beside it. The form appears at <Outlet />.
export function AuthLayout() {
  const { pathname } = useLocation();
  return (
    <div className="auth">
      <div className="auth-scene">
        <Landscape height={SUN_HEIGHT[pathname] ?? 0.5} />
        <Brand />
        <Reveal className="auth-pitch" order={2}>
          <h2>Your student profile, all in one place</h2>
          <p>Keep your school, grade, GPA and career interest together. Only you can view them.</p>
        </Reveal>
      </div>
      <main className="auth-sheet">
        <Reveal key={pathname} className="auth-page">
          <Outlet />
        </Reveal>
      </main>
    </div>
  );
}
