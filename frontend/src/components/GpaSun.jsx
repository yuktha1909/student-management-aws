import { useEffect } from 'react';
import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import * as m from 'motion/react-m';

const MAX_GPA = 4;
const CENTER = { x: 236, y: 226 };
const RADIUS = 176;

// A quarter circle: 0.00 is on the horizon and 4.00 is straight up.
function pointAt(gpa, radius = RADIUS) {
  const angle = (Math.min(Math.max(gpa, 0), MAX_GPA) / MAX_GPA) * (Math.PI / 2);
  return { x: CENTER.x - radius * Math.cos(angle), y: CENTER.y - radius * Math.sin(angle) };
}

function arcTo(gpa) {
  const start = pointAt(0);
  const end = pointAt(gpa);
  return `M${start.x} ${start.y}A${RADIUS} ${RADIUS} 0 0 1 ${end.x} ${end.y}`;
}

// The sun climbs with the GPA. Pass null when there is no valid GPA to show yet.
export function GpaSun({ gpa }) {
  const reduceMotion = useReducedMotion();
  const target = useMotionValue(0);
  const spring = useSpring(target, { stiffness: 70, damping: 15 });
  const value = reduceMotion ? target : spring;

  useEffect(() => {
    target.set(gpa ?? 0);
  }, [gpa, target]);

  const x = useTransform(value, (current) => pointAt(current).x);
  const y = useTransform(value, (current) => pointAt(current).y);
  const path = useTransform(value, arcTo);
  // Show the exact GPA as soon as the sun is close, so no wrong number lingers.
  const counter = useTransform(value, (current) => {
    const exact = target.get();
    const shown = Math.abs(current - exact) < 0.05 ? exact : current;
    return Math.min(Math.max(shown, 0), MAX_GPA).toFixed(2);
  });

  return (
    <div className={gpa === null ? 'gpa-sun gpa-sun-empty' : 'gpa-sun'}>
      <svg viewBox="0 0 270 250" aria-hidden="true">
        <defs>
          <radialGradient id="gpa-glow">
            <stop stopColor="#ffd9a0" stopOpacity="0.8" />
            <stop offset="0.4" stopColor="#ff8f66" stopOpacity="0.35" />
            <stop offset="1" stopColor="#ff7a59" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gpa-trail" gradientUnits="userSpaceOnUse" x1="60" y1="226" x2="236" y2="50">
            <stop stopColor="#ff7a59" stopOpacity="0.35" />
            <stop offset="1" stopColor="#ffd08f" />
          </linearGradient>
        </defs>
        <path className="gpa-track" d={arcTo(MAX_GPA)} />
        {[0, 1, 2, 3, 4].map((mark) => {
          const inner = pointAt(mark, RADIUS - 15);
          const outer = pointAt(mark, RADIUS - 9);
          const label = pointAt(mark, RADIUS - 28);
          return (
            <g key={mark}>
              <path className="gpa-tick" d={`M${inner.x} ${inner.y}L${outer.x} ${outer.y}`} />
              <text className="gpa-mark" x={label.x} y={label.y + 4} textAnchor="middle">
                {mark}
              </text>
            </g>
          );
        })}
        {gpa !== null && <m.path className="gpa-trail" d={path} />}
        <m.g className="gpa-light" style={{ x, y }}>
          <circle r="58" fill="url(#gpa-glow)" />
          <circle r="15" fill="#ffe9c4" />
        </m.g>
      </svg>
      <p>
        <span className="visually-hidden">GPA {gpa === null ? 'not entered' : `${gpa.toFixed(2)} out of 4.00`}</span>
        <span aria-hidden="true">
          <strong>{gpa === null ? '–' : <m.span>{counter}</m.span>}</strong>
          GPA out of 4.00
        </span>
      </p>
    </div>
  );
}
