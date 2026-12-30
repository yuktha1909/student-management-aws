import { useEffect } from 'react';
import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import * as m from 'motion/react-m';

// Decorative first-light scene behind the login pages. It shows no student data.
const STARS = [
  [70, 90, 2], [240, 60, 1.6], [420, 80, 1.3], [505, 230, 1.7],
  [600, 110, 2], [690, 50, 1.4], [760, 190, 1.8], [860, 90, 1.5], [950, 220, 1.3], [1040, 70, 2.1],
  [1130, 160, 1.5], [560, 340, 1.2], [820, 310, 1.4],
];

// Moves a layer against the pointer. Layers with more depth move further.
function useParallax(x, y, depth) {
  return { x: useTransform(x, (value) => value * depth), y: useTransform(y, (value) => value * depth * 0.4) };
}

// height is how far the sun has risen, from 0 to 1.
export function Landscape({ height }) {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, { stiffness: 50, damping: 18 });
  const y = useSpring(pointerY, { stiffness: 50, damping: 18 });
  const far = useParallax(x, y, -8);
  const middle = useParallax(x, y, -18);
  const near = useParallax(x, y, -34);

  useEffect(() => {
    if (reduceMotion || !window.matchMedia('(pointer: fine)').matches) return undefined;
    function follow(event) {
      pointerX.set(event.clientX / window.innerWidth - 0.5);
      pointerY.set(event.clientY / window.innerHeight - 0.5);
    }
    window.addEventListener('pointermove', follow, { passive: true });
    return () => window.removeEventListener('pointermove', follow);
  }, [reduceMotion, pointerX, pointerY]);

  return (
    <svg className="landscape" viewBox="0 0 1200 900" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#120e33" />
          <stop offset="0.38" stopColor="#33246f" />
          <stop offset="0.62" stopColor="#8a417f" />
          <stop offset="0.8" stopColor="#f2795f" />
          <stop offset="1" stopColor="#ffc58a" />
        </linearGradient>
        <radialGradient id="sun-glow">
          <stop stopColor="#ffe1b0" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#ff9d6b" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ff7a59" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hill-far" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#a34d80" />
          <stop offset="1" stopColor="#5f2f78" />
        </linearGradient>
        <linearGradient id="hill-middle" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#58306f" />
          <stop offset="1" stopColor="#2f1f5c" />
        </linearGradient>
        <linearGradient id="hill-near" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#2b1c57" />
          <stop offset="1" stopColor="#120d33" />
        </linearGradient>
        <linearGradient id="path-light" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffd2a1" />
          <stop offset="1" stopColor="#c9617a" />
        </linearGradient>
      </defs>

      <rect width="1200" height="900" fill="url(#sky)" />
      {STARS.map(([cx, cy, r], index) => (
        <circle key={cx} className="star" cx={cx} cy={cy} r={r} style={{ '--i': index }} />
      ))}

      <m.g style={far}>
        <m.g
          initial={{ y: 260 }}
          animate={{ y: 40 - height * 110 }}
          transition={{ type: 'spring', stiffness: 28, damping: 14 }}
        >
          <circle cx="430" cy="610" r="300" fill="url(#sun-glow)" />
          <circle cx="430" cy="610" r="62" fill="#ffe9c4" />
        </m.g>
      </m.g>
      <m.g style={far}>
        <path d="M-80 690C60 600 170 640 290 660s190-80 330-60 200 90 330 40 210-90 340-40v320H-80z" fill="url(#hill-far)" />
      </m.g>
      <m.g style={middle}>
        <path d="M-80 760c160-70 260-60 400-20s250 10 390-30 260-40 580 30v240H-80z" fill="url(#hill-middle)" />
        {/* The school on the hill */}
        <g transform="translate(-160 26)">
        <g fill="#1d1445">
          <path d="M640 716v-58h34v-30l32-24 32 24v30h34v58z" />
          <path d="M705 606v-34h2v34zM707 573l24 8-24 8z" />
        </g>
        <g fill="#ffd08f">
          <path d="M650 670h10v13h-10zM752 670h10v13h-10zM683 660h10v13h-10zM719 660h10v13h-10zM699 690h14v26h-14z" />
          <circle cx="706" cy="636" r="7" />
        </g>
        </g>
      </m.g>
      <m.g style={near}>
        <path d="M-80 850c200-90 420-90 640-50s460 10 720-50v230H-80z" fill="url(#hill-near)" />
        <path d="M470 960c-40-60 60-80 130-104s76-42 104-74c-10 38-14 60-66 88s-76 50-52 90z" fill="url(#path-light)" opacity="0.8" />
        <g fill="#0e0a2a">
          <path d="M206 830v-70h8v70zM210 660c34 0 46 34 40 64s-24 44-40 44-34-14-40-44 6-64 40-64z" />
          <path d="M296 824v-46h6v46zM299 712c24 0 32 24 28 45s-16 30-28 30-24-9-28-30 4-45 28-45z" />
          <path d="M118 838v-40h5v40zM120 744c20 0 28 20 24 38s-14 26-24 26-20-8-24-26 4-38 24-38z" />
        </g>
      </m.g>
    </svg>
  );
}
