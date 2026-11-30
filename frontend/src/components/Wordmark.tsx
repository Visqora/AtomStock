import { WORD } from '../content'

// The footer wordmark as live SVG text (the CDN artwork spells the old name): the sunset gradient, crisp at the top,
// a blurred copy fading in towards the baseline.
// ponytail: text-based, not stroke-built letterforms; swap in a drawn SVG if the brand gets one.
export function Wordmark({ className }: { className: string }) {
  const text = (props: object) => (
    <text x="20" y="300" textLength="1440" lengthAdjust="spacingAndGlyphs" fontSize="330" fontFamily="Involve, Arial, sans-serif" letterSpacing="-13" fill="url(#wordmark-color)" {...props}>
      {WORD}
    </text>
  )
  return (
    <svg className={className} viewBox="0 0 1480 400" role="img" aria-label={WORD}>
      <defs>
        <linearGradient id="wordmark-color" x1="0" y1="40" x2="0" y2="300" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFB3B3" />
          <stop offset=".33" stopColor="#FFB3B3" />
          <stop offset=".5" stopColor="#F44DEB" />
          <stop offset=".65" stopColor="#FB2FA7" />
          <stop offset=".8" stopColor="#FD8C55" />
          <stop offset=".9" stopColor="#F9A438" />
          <stop offset="1" stopColor="#F4AC24" />
        </linearGradient>
        <linearGradient id="wordmark-fade" x1="0" y1="150" x2="0" y2="320" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <linearGradient id="wordmark-hold" x1="0" y1="150" x2="0" y2="320" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="wordmark-crisp" maskUnits="userSpaceOnUse">
          <rect width="1480" height="400" fill="url(#wordmark-hold)" />
        </mask>
        <mask id="wordmark-soft" maskUnits="userSpaceOnUse">
          <rect width="1480" height="400" fill="url(#wordmark-fade)" />
        </mask>
        <filter id="wordmark-blur" x="-5%" y="-20%" width="110%" height="140%">
          <feGaussianBlur stdDeviation="9.7" />
        </filter>
      </defs>
      {text({ mask: 'url(#wordmark-crisp)' })}
      <g mask="url(#wordmark-soft)">{text({ filter: 'url(#wordmark-blur)' })}</g>
    </svg>
  )
}
