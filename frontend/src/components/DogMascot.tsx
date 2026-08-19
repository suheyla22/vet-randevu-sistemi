export function DogMascot({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <style>{`
        @keyframes vetdog-bob { 0%, 100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-3px) rotate(2deg); } }
        @keyframes vetdog-tail { 0%, 100% { transform: rotate(-14deg); } 50% { transform: rotate(16deg); } }
        @keyframes vetdog-blink { 0%, 90%, 100% { transform: scaleY(1); } 95% { transform: scaleY(0.1); } }
        .vetdog-body { animation: vetdog-bob 3.4s ease-in-out infinite; transform-origin: center bottom; }
        .vetdog-tail { animation: vetdog-tail 1.8s ease-in-out infinite; transform-origin: 95px 78px; }
        .vetdog-eyes { animation: vetdog-blink 5s ease-in-out infinite 1s; transform-origin: center; }
      `}</style>
      <svg viewBox="0 0 130 100" className="w-full h-full">
        <g className="vetdog-body">
          <path className="vetdog-tail" d="M 95 78 C 112 74, 118 60, 110 48" stroke="#a97452" strokeWidth="8" strokeLinecap="round" fill="none" />
          <ellipse cx="60" cy="76" rx="30" ry="18" fill="#c98a5e" />
          <circle cx="55" cy="42" r="26" fill="#c98a5e" />
          <path d="M 32 32 Q 20 46 28 62 Q 38 58 38 40 Z" fill="#a97452" />
          <path d="M 78 32 Q 92 42 86 58 Q 76 56 74 38 Z" fill="#a97452" />
          <g className="vetdog-eyes">
            <ellipse cx="46" cy="42" rx="4" ry="5" fill="#2d2a26" />
            <ellipse cx="66" cy="42" rx="4" ry="5" fill="#2d2a26" />
          </g>
          <ellipse cx="55" cy="52" rx="10" ry="7" fill="#f4e3d3" />
          <circle cx="55" cy="51" r="3.5" fill="#2d2a26" />
          <path d="M 55 54 Q 55 58 50 59 M 55 54 Q 55 58 60 59" stroke="#2d2a26" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
