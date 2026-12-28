// A circle filled in proportion to the GPA: 4.00 is a full circle.
// Pass null when there is no valid GPA to show yet.
export function GpaRing({ gpa }) {
  const text = gpa === null ? '–' : gpa.toFixed(2);
  return (
    <div className="gpa-ring">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="gpa-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#a5b4fc" />
            <stop offset="1" stopColor="#6366f1" />
          </linearGradient>
        </defs>
        <circle className="gpa-track" cx="60" cy="60" r="52" />
        {gpa > 0 && (
          // pathLength lets us describe the circle as 100 units long.
          <circle
            className="gpa-value"
            cx="60"
            cy="60"
            r="52"
            pathLength="100"
            strokeDasharray={`${(gpa / 4) * 100} 100`}
          />
        )}
      </svg>
      <p>
        <strong>{text}</strong> <span>out of 4.00</span>
      </p>
    </div>
  );
}
