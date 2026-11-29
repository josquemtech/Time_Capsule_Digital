export function WaxSeal() {
  return (
    <div className="seal" aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <defs>
          <linearGradient id="sealGlass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff4766" />
            <stop offset="50%" stopColor="#d92044" />
            <stop offset="100%" stopColor="#9a132e" />
          </linearGradient>
          <radialGradient id="sealSpec" cx="35%" cy="35%" r="60%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.7)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.1)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="sealGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        <circle cx="60" cy="60" r="54" fill="url(#sealGlass)" filter="url(#sealGlow)" />
        <circle cx="60" cy="60" r="54" fill="url(#sealSpec)" />
        <circle cx="60" cy="60" r="47" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="40" fill="none" stroke="#f6d365" strokeWidth="1" strokeDasharray="3 3" />
        <path d="M60 32c10 12 10 18 0 28-10-12-10-18 0-28z" fill="#ffffff" opacity="0.9" />
        <path d="M60 60c10 12 10 18 0 28-10-12-10-18 0-28z" fill="#f6d365" opacity="0.9" />
        <path d="M46 52h28M46 68h28" stroke="rgba(255,255,255,0.8)" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
