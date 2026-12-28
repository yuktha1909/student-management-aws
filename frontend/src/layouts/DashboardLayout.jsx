import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { Brand } from '../components/Brand.jsx';
import { Icon } from '../components/Icon.jsx';
import { Message } from '../components/Feedback.jsx';

// Sidebar and top bar for logged-in pages. The page appears at <Outlet />.
export function DashboardLayout() {
  const { user, hasProfile, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState('');

  async function handleLogout() {
    setLoggingOut(true);
    setError('');
    try {
      await logout();
    } catch (failure) {
      setError(`You are still logged in. ${failure.message}`);
      setLoggingOut(false);
    }
  }

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <Brand />
        <nav aria-label="Main">
          <NavLink to="/profile" end>
            <Icon name="user" /> My profile
          </NavLink>
          {hasProfile ? (
            <NavLink to="/profile/edit">
              <Icon name="edit" /> Edit profile
            </NavLink>
          ) : (
            <NavLink to="/profile/new">
              <Icon name="plus" /> Create profile
            </NavLink>
          )}
        </nav>
        <div className="sidebar-status">
          <Icon name={hasProfile ? 'check' : 'info'} />
          <p>
            <strong>{hasProfile ? 'Profile complete' : 'Profile not created'}</strong>
            {hasProfile ? 'Your details are saved.' : 'Add your details to finish.'}
          </p>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <Brand />
          <p className="topbar-title">Student dashboard</p>
          <div className="account">
            <Avatar name={user?.fullName} />
            {user && (
              <p className="account-name">
                <strong>{user.fullName}</strong>
                <span>{user.email}</span>
              </p>
            )}
            <button
              type="button"
              className="button button-secondary"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <Icon name="logout" size={18} />
              {loggingOut ? 'Logging out…' : 'Log out'}
            </button>
          </div>
        </header>
        <main className="workspace-main">
          {error && <Message type="error">{error}</Message>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
