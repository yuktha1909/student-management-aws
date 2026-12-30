import * as m from 'motion/react-m';

// A sun that has slipped below the horizon, for the Page not found screen.
export function NotFoundSun() {
  return (
    <svg className="lost-sun" viewBox="0 0 320 130" aria-hidden="true">
      <clipPath id="above-horizon"><rect width="320" height="112" /></clipPath>
      <g clipPath="url(#above-horizon)">
        <m.circle
          cx="160"
          fill="#ff8a5f"
          r="58"
          initial={{ cy: 60 }}
          animate={{ cy: 122 }}
          transition={{ type: 'spring', stiffness: 26, damping: 9, delay: 0.2 }}
        />
      </g>
      <path d="M10 112h300" stroke="#3b2a80" strokeWidth="4" strokeLinecap="round" />
      <path d="M118 124h84" stroke="#ffc9ad" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
