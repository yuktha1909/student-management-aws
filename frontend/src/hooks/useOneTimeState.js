import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

// Reads a message passed from the previous page, then clears it
// so that it does not appear again after a refresh.
export function useOneTimeState() {
  const location = useLocation();
  const navigate = useNavigate();
  const [state] = useState(location.state ?? {});

  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  return state;
}
