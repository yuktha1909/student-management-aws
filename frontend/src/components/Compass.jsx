import * as m from 'motion/react-m';

// Decoration for the career card. The needle swings and settles.
export function Compass() {
  return (
    <svg className="compass" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="96" fill="#fff" opacity="0.35" />
      <circle cx="100" cy="100" r="80" fill="#fffaf5" stroke="#f3cdb8" strokeWidth="2" />
      {Array.from({ length: 24 }, (_, index) => (
        <path
          key={index}
          d={index % 6 === 0 ? 'M100 26v14' : 'M100 26v6'}
          stroke={index % 6 === 0 ? '#3b2a80' : '#c9a9b8'}
          strokeWidth="2.5"
          strokeLinecap="round"
          transform={`rotate(${index * 15} 100 100)`}
        />
      ))}
      <m.g
        initial={{ rotate: -150 }}
        animate={{ rotate: 38 }}
        transition={{ type: 'spring', stiffness: 38, damping: 5, delay: 0.3 }}
      >
        <path d="M100 42l13 58H87z" fill="#f0603f" />
        <path d="M100 42v58h13z" fill="#cf4527" />
        <path d="M100 158l13-58H87z" fill="#3b2a80" />
        <path d="M100 158v-58h13z" fill="#271b5c" />
      </m.g>
      <circle cx="100" cy="100" r="6" fill="#fffaf5" stroke="#271b5c" strokeWidth="3" />
    </svg>
  );
}
