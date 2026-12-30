import { useState } from 'react';

// Remembers a display choice in this browser. Never use it for student data.
export function useSavedChoice(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? defaultValue;
    } catch {
      return defaultValue; // storage can be blocked, for example in private windows
    }
  });

  function save(newValue) {
    setValue(newValue);
    try {
      localStorage.setItem(key, JSON.stringify(newValue));
    } catch {
      // The choice still works until the page is refreshed.
    }
  }

  return [value, save];
}
