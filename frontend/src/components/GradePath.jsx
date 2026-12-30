import * as m from 'motion/react-m';
import { GRADES } from '../utils/grades.js';

function describe(grade) {
  const left = GRADES.at(-1) - grade;
  if (left === 0) return 'This is the final grade.';
  return left === 1 ? 'One more grade after this one.' : `${left} more grades after this one.`;
}

// Where the student is between Grade 9 and Grade 12.
export function GradePath({ grade }) {
  const position = GRADES.indexOf(grade);
  return (
    <div className="grade-path">
      <p className="figure">Grade {grade}</p>
      <p className="lead">{describe(grade)}</p>
      <ol aria-hidden="true">
        <m.li
          className="grade-line"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: position / (GRADES.length - 1) }}
          transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 0.8, 0.3, 1] }}
        />
        {GRADES.map((step, index) => (
          <m.li
            key={step}
            className={index < position ? 'done' : index === position ? 'current' : undefined}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.35 + index * 0.12 }}
          >
            <span />
            {step}
          </m.li>
        ))}
      </ol>
    </div>
  );
}
