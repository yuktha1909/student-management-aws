import * as m from 'motion/react-m';

// A letter slides out of an envelope once the request has been sent.
export function Envelope() {
  return (
    <svg className="envelope" viewBox="0 0 160 130" aria-hidden="true">
      <path d="M18 56 80 14l62 42v58a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8z" fill="#3b2a80" />
      <m.g
        initial={{ y: 46 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 90, damping: 12, delay: 0.25 }}
      >
        <rect x="34" y="16" width="92" height="84" rx="6" fill="#fff" stroke="#e4def0" strokeWidth="1.500" />
        <circle cx="80" cy="40" r="11" fill="#ff8a5f" />
        <path d="M50 62h60M50 74h38" stroke="#d9d2ea" strokeWidth="5" strokeLinecap="round" />
      </m.g>
      <path d="M18 56l62 40 62-40v58a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8z" fill="#5a45b0" />
      <path d="M20 119l60-42 60 42a8 8 0 0 1-6 3H26a8 8 0 0 1-6-3z" fill="#6f59c9" />
    </svg>
  );
}
