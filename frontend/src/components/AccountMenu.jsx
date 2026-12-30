import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { Avatar } from './Avatar.jsx';
import { Icon } from './Icon.jsx';

// The student's name and email, with the log out button.
export function AccountMenu({ user, loggingOut, onLogout }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  // Close when the student clicks elsewhere, moves focus away or presses Escape.
  useEffect(() => {
    if (!open) return undefined;
    function closeOutside(event) {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div className="account" ref={menuRef}>
      <button
        type="button"
        ref={buttonRef}
        className="account-button"
        aria-expanded={open}
        aria-controls="account-menu"
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <Avatar name={user?.fullName} />
        <span className="account-name">{user?.fullName ?? 'Your account'}</span>
        <Icon name="chevron" size={16} />
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            id="account-menu"
            className="account-menu"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 480, damping: 32 }}
          >
            {user && (
              <p>
                <strong>{user.fullName}</strong>
                <span>{user.email}</span>
              </p>
            )}
            <button type="button" className="menu-item" onClick={onLogout} disabled={loggingOut}>
              <Icon name="logout" size={18} />
              {loggingOut ? 'Logging out…' : 'Log out'}
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
