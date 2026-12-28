import { useEffect, useState } from 'react';

// Loads data when a page opens. "request" must be a function returning a promise.
export function useLoad(request) {
  const [state, setState] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let pageIsOpen = true;
    setState({ loading: true });
    request().then(
      (data) => pageIsOpen && setState({ loading: false, data }),
      (error) => pageIsOpen && setState({ loading: false, error }),
    );
    // Ignore the answer if the student leaves before it arrives.
    return () => {
      pageIsOpen = false;
    };
    // Runs once on opening, and again only when retry() is called.
  }, [attempt]);

  return { ...state, retry: () => setAttempt((count) => count + 1) };
}
