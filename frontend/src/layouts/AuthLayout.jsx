import { Outlet } from 'react-router';
import { Brand } from '../components/Brand.jsx';
import { Icon } from '../components/Icon.jsx';
import { StudyIllustration } from '../components/Illustrations.jsx';

// Split screen for Login and Register. The form appears at <Outlet />.
export function AuthLayout() {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Brand />
        <div className="auth-pitch">
          <StudyIllustration />
          <h2>Your student profile, all in one place</h2>
          <ul>
            <li>
              <Icon name="school" /> Your school, grade and GPA together
            </li>
            <li>
              <Icon name="career" /> The career you are interested in
            </li>
            <li>
              <Icon name="lock" /> A profile that only you can view
            </li>
          </ul>
        </div>
      </aside>
      <main className="auth-main">
        <Outlet />
      </main>
    </div>
  );
}
