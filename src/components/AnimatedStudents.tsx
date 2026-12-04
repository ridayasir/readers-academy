// Animated student illustrations — pure inline SVG + CSS, Navy #142D50 / White only.
// No external images, no new dependencies, no functional changes.
// Three characters: one waving, one studying with a book, one walking with a bag.
export function AnimatedStudents({ variant = 'hero' }: { variant?: 'hero' | 'mini' }) {
  const w = variant === 'mini' ? 300 : 420
  const h = variant === 'mini' ? 110 : 190
  return (
    <svg
      className={`students-svg students-${variant}`}
      viewBox="0 0 420 190"
      width={w}
      height={h}
      role="img"
      aria-label="Animated students studying and waving"
    >
      {/* ground line */}
      <line x1="20" y1="172" x2="400" y2="172" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      {/* floating books / pencils */}
      <g className="stu-float" opacity="0.9">
        <rect x="330" y="18" width="34" height="24" rx="3" fill="none" stroke="currentColor" strokeWidth="3" />
        <line x1="347" y1="18" x2="347" y2="42" stroke="currentColor" strokeWidth="3" />
      </g>
      <g className="stu-float stu-float-delay" opacity="0.7">
        <circle cx="28" cy="34" r="7" fill="currentColor" />
        <circle cx="48" cy="22" r="5" fill="currentColor" />
      </g>

      {/* Student 1 — waving, left */}
      <g className="stu-bob">
        <circle cx="86" cy="66" r="24" fill="currentColor" />
        <circle cx="78" cy="62" r="3" fill="#142D50" />
        <circle cx="94" cy="62" r="3" fill="#142D50" />
        <path d="M76 76 Q86 84 96 76" stroke="#142D50" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M58 172 L58 118 Q58 96 86 96 Q114 96 114 118 L114 172 Z" fill="currentColor" />
        <path d="M86 108 L86 140" stroke="#142D50" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
        {/* waving arm */}
        <g className="stu-wave" style={{ transformOrigin: '112px 108px' }}>
          <line x1="112" y1="110" x2="140" y2="74" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
          <circle cx="143" cy="70" r="8" fill="currentColor" />
        </g>
        <line x1="60" y1="112" x2="40" y2="138" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
      </g>

      {/* Student 2 — studying with a book, centre */}
      <g className="stu-bob stu-bob-delay">
        <circle cx="210" cy="72" r="24" fill="currentColor" />
        <circle cx="202" cy="68" r="3" fill="#142D50" />
        <circle cx="218" cy="68" r="3" fill="#142D50" />
        <path d="M200 82 Q210 90 220 82" stroke="#142D50" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* cap */}
        <path d="M186 62 Q210 40 234 62 L228 66 Q210 52 192 66 Z" fill="#142D50" opacity="0.55" />
        <path d="M182 172 L182 122 Q182 102 210 102 Q238 102 238 122 L238 172 Z" fill="currentColor" />
        {/* open book */}
        <g className="stu-book">
          <path d="M178 138 Q194 128 210 138 Q226 128 242 138 L242 158 Q226 148 210 158 Q194 148 178 158 Z" fill="#fff" stroke="#142D50" strokeWidth="3" />
          <line x1="210" y1="138" x2="210" y2="158" stroke="#142D50" strokeWidth="3" />
        </g>
      </g>

      {/* Student 3 — walking with a bag, right */}
      <g className="stu-walk">
        <circle cx="322" cy="62" r="24" fill="currentColor" />
        <circle cx="314" cy="58" r="3" fill="#142D50" />
        <circle cx="330" cy="58" r="3" fill="#142D50" />
        <path d="M312 72 Q322 80 332 72" stroke="#142D50" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M296 172 L296 116 Q296 94 322 94 Q348 94 348 116 L348 172 Z" fill="currentColor" />
        {/* bag */}
        <rect x="348" y="118" width="26" height="34" rx="6" fill="currentColor" opacity="0.85" />
        {/* walking legs */}
        <g className="stu-leg-a" style={{ transformOrigin: '312px 168px' }}>
          <line x1="312" y1="168" x2="300" y2="186" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
        </g>
        <g className="stu-leg-b" style={{ transformOrigin: '332px 168px' }}>
          <line x1="332" y1="168" x2="344" y2="186" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
        </g>
        <line x1="298" y1="110" x2="282" y2="136" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
      </g>
    </svg>
  )
}
