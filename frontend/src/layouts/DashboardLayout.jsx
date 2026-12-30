import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import * as m from 'motion/react-m';
import { useAuth } from '../context/AuthContext.jsx';
import { useSavedChoice } from '../hooks/useSavedChoice.js';
import { AccountMenu } from '../components/AccountMenu.jsx';
import { Brand } from '../components/Brand.jsx';
import { Icon } from '../components/Icon.jsx';
import { Message } from '../components/Feedback.jsx';
import { Reveal } from '../components/Reveal.jsx';

// Sidebar and top bar for logged-in pages. The page appears at <Outlet />.
// On small screens the sidebar becomes a bar at the bottom.
export function DashboardLayout() {
  const { user, hasProfile, logout } = useAuth();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useSavedChoice('sidebar-collapsed', false);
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
    <div className={collapsed ? 'dashboard dashboard-collapsed' : 'dashboard'}>
      <aside className="sidebar">
        <Brand />
        <nav aria-label="Main">
          <NavItem to="/profile" icon="user">My profile</NavItem>
          {hasProfile ? (
            <NavItem to="/profile/edit" icon="edit">Edit profile</NavItem>
          ) : (
            <NavItem to="/profile/new" icon="plus">Create profile</NavItem>
          )}
        </nav>
        <button
          type="button"
          className="nav-item sidebar-toggle"
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => setCollapsed(!collapsed)}
        >
          <Icon name="panel" />
          <span>Collapse</span>
        </button>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <Brand />
          <AccountMenu user={user} loggingOut={loggingOut} onLogout={handleLogout} />
        </header>
        <main className="workspace-main">
          {error && <Message type="error">{error}</Message>}
          <Reveal key={pathname} className="page">
            <Outlet />
          </Reveal>
        </main>
      </div>
    </div>
  );
}

// The highlight has one layoutId, so it slides from link to link.
function NavItem({ to, icon, children }) {
  return (
    <NavLink to={to} end className="nav-item" title={children}>
      {({ isActive }) => (
        <>
          {isActive && (
            <m.span
              layoutId="nav-highlight"
              className="nav-highlight"
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            />
          )}
          <Icon name={icon} />
          <span>{children}</span>
        </>
      )}
    </NavLink>
  );
}
