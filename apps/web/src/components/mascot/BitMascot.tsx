export function BitMascot({ className = '' }: { className?: string }) {
  return (
    <div className={`relative select-none ${className}`} aria-label="Bit — маскот CodeHive" role="img">
      <svg viewBox="0 0 120 140" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        {/* Body */}
        <rect x="20" y="40" width="80" height="70" rx="20" fill="#23232E" stroke="#3A3A45" strokeWidth="1.5"/>
        {/* Head */}
        <rect x="25" y="10" width="70" height="55" rx="16" fill="#1A1A22" stroke="#2A2A33" strokeWidth="1.5"/>
        {/* Eyes */}
        <circle cx="45" cy="35" r="10" fill="#FF6B35" opacity="0.9"/>
        <circle cx="75" cy="35" r="10" fill="#FF6B35" opacity="0.9"/>
        <circle cx="45" cy="35" r="5" fill="#150A05"/>
        <circle cx="75" cy="35" r="5" fill="#150A05"/>
        {/* Eye shine */}
        <circle cx="47" cy="33" r="2" fill="white" opacity="0.7"/>
        <circle cx="77" cy="33" r="2" fill="white" opacity="0.7"/>
        {/* Mouth */}
        <path d="M48 52 Q60 62 72 52" stroke="#3A3A45" strokeWidth="2" strokeLinecap="round" fill="none"/>
        {/* Antenna */}
        <line x1="60" y1="10" x2="60" y2="0" stroke="#2A2A33" strokeWidth="2"/>
        <circle cx="60" cy="0" r="4" fill="#FF6B35"/>
        {/* Arms */}
        <rect x="2" y="55" width="18" height="30" rx="9" fill="#1A1A22" stroke="#2A2A33" strokeWidth="1.5"/>
        <rect x="100" y="55" width="18" height="30" rx="9" fill="#1A1A22" stroke="#2A2A33" strokeWidth="1.5"/>
        {/* Code tag on belly */}
        <rect x="35" y="65" width="50" height="20" rx="5" fill="#15151C"/>
        <text x="41" y="79" fontFamily="monospace" fontSize="10" fill="#7DD3A0">&lt;code/&gt;</text>
        {/* Feet */}
        <rect x="35" y="105" width="18" height="14" rx="7" fill="#1A1A22" stroke="#2A2A33" strokeWidth="1.5"/>
        <rect x="67" y="105" width="18" height="14" rx="7" fill="#1A1A22" stroke="#2A2A33" strokeWidth="1.5"/>
      </svg>
    </div>
  )
}
