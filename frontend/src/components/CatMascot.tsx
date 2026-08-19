export function CatMascot({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <style>{`
        @keyframes vetmascot-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes vetmascot-blink {
          0%, 88%, 100% { transform: scaleY(1); }
          93% { transform: scaleY(0.1); }
        }
        @keyframes vetmascot-tail {
          0%, 100% { transform: rotate(-10deg); }
          50% { transform: rotate(12deg); }
        }
        @keyframes vetmascot-ear {
          0%, 85%, 100% { transform: rotate(0deg); }
          90% { transform: rotate(-6deg); }
        }
        .vetmascot-body { animation: vetmascot-bob 3s ease-in-out infinite; transform-origin: center bottom; }
        .vetmascot-eyes { animation: vetmascot-blink 4.5s ease-in-out infinite; transform-origin: center; }
        .vetmascot-tail { animation: vetmascot-tail 2.4s ease-in-out infinite; transform-origin: 78px 92px; }
        .vetmascot-ear-l { animation: vetmascot-ear 5s ease-in-out infinite; transform-origin: 38px 30px; }
        .vetmascot-ear-r { animation: vetmascot-ear 5s ease-in-out infinite 0.3s; transform-origin: 82px 30px; }
      `}</style>
      <svg viewBox="0 0 130 130" className="w-full h-full">
        <g className="vetmascot-body">
          {/* kuyruk */}
          <path
            className="vetmascot-tail"
            d="M 78 92 C 100 92, 112 78, 108 60"
            stroke="#f4a94f"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
          {/* gövde */}
          <ellipse cx="60" cy="98" rx="34" ry="22" fill="#fbbf6d" />
          {/* patiler */}
          <ellipse cx="42" cy="116" rx="8" ry="6" fill="#fdd9a6" />
          <ellipse cx="78" cy="116" rx="8" ry="6" fill="#fdd9a6" />
          {/* kafa */}
          <circle cx="60" cy="55" r="32" fill="#fbbf6d" />
          {/* kulaklar */}
          <path className="vetmascot-ear-l" d="M 30 38 L 24 14 L 48 30 Z" fill="#fbbf6d" />
          <path className="vetmascot-ear-r" d="M 90 38 L 96 14 L 72 30 Z" fill="#fbbf6d" />
          <path d="M 32 34 L 30 20 L 44 30 Z" fill="#fda4af" />
          <path d="M 88 34 L 90 20 L 76 30 Z" fill="#fda4af" />
          {/* yanak desenleri */}
          <ellipse cx="38" cy="60" rx="7" ry="5" fill="#f9a94a" opacity="0.6" />
          <ellipse cx="82" cy="60" rx="7" ry="5" fill="#f9a94a" opacity="0.6" />
          {/* gözler */}
          <g className="vetmascot-eyes">
            <ellipse cx="48" cy="52" rx="4.5" ry="6" fill="#2d2a26" />
            <ellipse cx="72" cy="52" rx="4.5" ry="6" fill="#2d2a26" />
            <circle cx="49.5" cy="49.5" r="1.4" fill="white" />
            <circle cx="73.5" cy="49.5" r="1.4" fill="white" />
          </g>
          {/* burun + ağız */}
          <path d="M 57 62 L 63 62 L 60 66 Z" fill="#fda4af" />
          <path d="M 60 66 Q 60 70 55 71" stroke="#2d2a26" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M 60 66 Q 60 70 65 71" stroke="#2d2a26" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          {/* bıyıklar */}
          <path d="M 22 58 L 38 60 M 22 66 L 38 64" stroke="#2d2a26" strokeWidth="1" opacity="0.5" strokeLinecap="round" />
          <path d="M 98 58 L 82 60 M 98 66 L 82 64" stroke="#2d2a26" strokeWidth="1" opacity="0.5" strokeLinecap="round" />
          {/* tasma */}
          <path d="M 38 80 Q 60 90 82 80" stroke="#10b981" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="60" cy="87" r="3.5" fill="#f0b429" />
        </g>
      </svg>
    </div>
  );
}
