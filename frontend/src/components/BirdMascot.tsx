export function BirdMascot({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <style>{`
        @keyframes vetbird-fly { 0%, 100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-8px) rotate(4deg); } }
        @keyframes vetbird-wing { 0%, 100% { transform: rotate(0deg) scaleY(1); } 50% { transform: rotate(-25deg) scaleY(0.7); } }
        .vetbird-body { animation: vetbird-fly 2.2s ease-in-out infinite; }
        .vetbird-wing { animation: vetbird-wing 0.5s ease-in-out infinite; transform-origin: 44px 40px; }
      `}</style>
      <svg viewBox="0 0 80 70" className="w-full h-full">
        <g className="vetbird-body">
          <ellipse cx="40" cy="42" rx="18" ry="15" fill="#7dd3c0" />
          <circle cx="55" cy="30" r="11" fill="#7dd3c0" />
          <path d="M 65 30 L 74 27 L 65 34 Z" fill="#f0b429" />
          <circle cx="58" cy="27" r="1.8" fill="#2d2a26" />
          <path className="vetbird-wing" d="M 44 40 Q 30 38 26 50 Q 38 52 44 44 Z" fill="#3fae94" />
          <path d="M 30 54 L 26 62 M 36 56 L 34 64" stroke="#f0b429" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
