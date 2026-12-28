import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../services/api.js';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

// Remembers whether the student is logged in and shares it with every page.
// The token itself is in an HttpOnly cookie, so this code never sees it.
export function AuthProvider({ children }) {
  // status is 'loading', 'guest', 'loggedIn' or 'error'
  const [status, setStatus] = useState('loading');
  const [hasProfile, setHasProfile] = useState(false);
  // Name and email for display. After a refresh these are known only if a
  // profile exists, because the backend sends them with the profile.
  const [user, setUser] = useState(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  // The page cannot read the cookie, so it asks the backend for the profile:
  // success = logged in, 404 = logged in without a profile, 401 = not logged in.
  async function checkLogin() {
    try {
      const { fullName, email } = await api.getProfile();
      setUser({ fullName, email });
      setHasProfile(true);
      setStatus('loggedIn');
    } catch (error) {
      setHasProfile(false);
      if (error.status === 404) setStatus('loggedIn');
      else if (error.status === 401) setStatus('guest');
      else setStatus('error');
    }
  }

  useEffect(() => {
    checkLogin();
  }, []);

  function retry() {
    setStatus('loading');
    checkLogin();
  }

  async function login(details) {
    const response = await api.login(details);
    setUser(response.user);
    setSessionExpired(false);
    await checkLogin();
  }

  async function logout() {
    await api.logout();
    setSessionExpired(false);
    setUser(null);
    setStatus('guest');
  }

  // profile is missing if it was created earlier, for example in another tab.
  function markProfileCreated(profile) {
    if (profile) setUser({ fullName: profile.fullName, email: profile.email });
    setHasProfile(true);
  }

  // Runs a request that needs login. If the login has expired,
  // the student becomes a guest and is sent to the login page.
  async function withLogin(request) {
    try {
      return await request();
    } catch (error) {
      if (error.status === 401) {
        setSessionExpired(true);
        setUser(null);
        setStatus('guest');
      }
      throw error;
    }
  }

  const value = {
    status,
    user,
    hasProfile,
    sessionExpired,
    retry,
    login,
    logout,
    withLogin,
    markProfileCreated,
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}
