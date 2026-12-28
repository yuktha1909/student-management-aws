// Decorative drawings. They contain no real or sample student data.

export function StudyIllustration() {
  return (
    <svg className="study-art" viewBox="0 0 480 340" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="art-sheet" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#e0e7ff" />
        </linearGradient>
        <linearGradient id="art-cap" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#818cf8" />
          <stop offset="1" stopColor="#4f46e5" />
        </linearGradient>
      </defs>

      <circle cx="262" cy="166" r="150" fill="#818cf8" opacity="0.1" />
      <circle cx="262" cy="166" r="108" fill="#818cf8" opacity="0.12" />

      {/* Profile sheet */}
      <g className="art-float">
        <rect x="196" y="34" width="206" height="250" rx="18" fill="#0b1437" opacity="0.28" transform="translate(8 12)" />
        <rect x="196" y="34" width="206" height="250" rx="18" fill="url(#art-sheet)" />
        <circle cx="236" cy="76" r="20" fill="#c7d2fe" />
        <circle cx="236" cy="71" r="7" fill="#4f46e5" />
        <path d="M224 89c2-8 7-11 12-11s10 3 12 11" fill="#4f46e5" />
        <rect x="268" y="64" width="96" height="9" rx="4.500" fill="#312e81" />
        <rect x="268" y="81" width="64" height="7" rx="3.500" fill="#a5b4fc" />
        <path d="M216 114h166" stroke="#c7d2fe" strokeWidth="2" />
        <circle cx="252" cy="168" r="28" stroke="#c7d2fe" strokeWidth="9" />
        <path d="M252 140a28 28 0 1 1-26.600 19.300" stroke="#4f46e5" strokeWidth="9" strokeLinecap="round" />
        <rect x="304" y="146" width="74" height="8" rx="4" fill="#a5b4fc" />
        <rect x="304" y="164" width="56" height="8" rx="4" fill="#c7d2fe" />
        <rect x="304" y="182" width="66" height="8" rx="4" fill="#c7d2fe" />
        <rect x="216" y="222" width="166" height="38" rx="10" fill="#e0e7ff" stroke="#c7d2fe" />
        <circle cx="236" cy="241" r="8" fill="#6366f1" />
        <rect x="254" y="237" width="86" height="8" rx="4" fill="#818cf8" />
      </g>

      {/* Books and graduation cap */}
      <g transform="translate(-36 0)">
      <rect x="66" y="290" width="176" height="26" rx="6" fill="#4338ca" />
      <rect x="78" y="296" width="152" height="14" rx="3" fill="#eef2ff" />
      <rect x="66" y="290" width="26" height="26" rx="6" fill="#4338ca" />
      <rect x="84" y="262" width="150" height="28" rx="6" fill="#a5b4fc" />
      <rect x="108" y="262" width="10" height="28" fill="#6366f1" />
      <rect x="214" y="262" width="6" height="28" fill="#6366f1" />
      <rect x="74" y="236" width="146" height="26" rx="6" fill="#6366f1" />
      <rect x="92" y="246" width="60" height="6" rx="3" fill="#c7d2fe" />
      <path d="M108 196v27c0 9 18 15 39 15s39-6 39-15v-27l-39 17z" fill="#312e81" />
      <path d="M147 158 68 188l79 32 79-32z" fill="url(#art-cap)" />
      <path d="M147 188l-57 10v26" stroke="#fcd34d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M85 222h10l3 18H82z" fill="#fcd34d" />
      </g>
      <path d="M20 316h420" stroke="#a5b4fc" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

export function EmptyProfileIllustration() {
  return (
    <svg className="empty-art" viewBox="0 0 220 160" fill="none" aria-hidden="true">
      <circle cx="110" cy="80" r="74" fill="#eef2ff" />
      <rect x="58" y="34" width="92" height="106" rx="12" fill="#c7d2fe" transform="rotate(-8 104 87)" />
      <rect x="66" y="28" width="92" height="110" rx="12" fill="#fff" stroke="#c7d2fe" strokeWidth="2" />
      <circle cx="112" cy="56" r="13" fill="#e0e7ff" />
      <circle cx="112" cy="53" r="4.500" fill="#818cf8" />
      <path d="M104 64c1.500-5 5-6.500 8-6.500s6.500 1.500 8 6.500" fill="#818cf8" />
      <path d="M84 84h56M84 98h56M84 112h34" stroke="#c7d2fe" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 11" />
      <circle cx="158" cy="122" r="19" fill="#4f46e5" stroke="#fff" strokeWidth="4" />
      <path d="M158 114v16M150 122h16" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" />
    </svg>
  );
}
