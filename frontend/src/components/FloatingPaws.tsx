import { PawPrint } from "lucide-react";

const PAWS = [
  { top: "8%", left: "12%", size: 22, delay: "0s", duration: "6s", rotate: "-15deg" },
  { top: "18%", left: "78%", size: 16, delay: "0.8s", duration: "7s", rotate: "20deg" },
  { top: "72%", left: "8%", size: 18, delay: "1.4s", duration: "5.5s", rotate: "10deg" },
  { top: "82%", left: "68%", size: 24, delay: "0.3s", duration: "6.5s", rotate: "-25deg" },
  { top: "45%", left: "88%", size: 14, delay: "2s", duration: "8s", rotate: "5deg" },
  { top: "35%", left: "4%", size: 15, delay: "1s", duration: "7.5s", rotate: "-8deg" },
  { top: "60%", left: "40%", size: 12, delay: "2.5s", duration: "6s", rotate: "15deg" },
];

export function FloatingPaws() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <style>{`
        @keyframes vetpaw-float {
          0%, 100% { transform: translateY(0) rotate(var(--r)); opacity: 0.35; }
          50% { transform: translateY(-14px) rotate(var(--r)); opacity: 0.6; }
        }
      `}</style>
      {PAWS.map((p, i) => (
        <PawPrint
          key={i}
          className="absolute text-white"
          style={{
            top: p.top,
            left: p.left,
            width: p.size,
            height: p.size,
            ["--r" as string]: p.rotate,
            animation: `vetpaw-float ${p.duration} ease-in-out infinite`,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
