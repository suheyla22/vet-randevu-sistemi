import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Mail, Lock, AlertCircle, PawPrint, ShieldCheck, CalendarCheck, Syringe } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";
import { FloatingPaws } from "../components/FloatingPaws";
import { LottieCat } from "../components/LottieCat";

const FEATURES = [
  { icon: CalendarCheck, text: "Saniyeler içinde randevu al, dolu saatleri anında gör" },
  { icon: ShieldCheck, text: "Lisansı doğrulanmış, admin onaylı veterinerler" },
  { icon: Syringe, text: "Aşı takvimini ve muayene geçmişini tek yerden takip et" },
];

export function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [resendLink, setResendLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNeedsVerification(false);
    setResendMessage(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.error ?? "Giriş başarısız");
      if (err.response?.data?.code === "EMAIL_NOT_VERIFIED") {
        setNeedsVerification(true);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResendMessage(null);
    setResendLink(null);
    const { data } = await api.post("/auth/resend-verification", { email });
    if (data.verificationLink) {
      setResendLink(data.verificationLink as string);
      setResendMessage("Bu ortamda gerçek e-posta gönderimi kısıtlı, bağlantıyı aşağıdan kullanabilirsin:");
    } else {
      setResendMessage("Doğrulama emaili tekrar gönderildi, gelen kutunu kontrol et.");
    }
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex">
      <style>{`
        @keyframes vetlogin-gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes vetlogin-blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(20px, -25px) scale(1.08); }
        }
        @keyframes vetlogin-fadeup {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .vetlogin-hero {
          background: linear-gradient(120deg, #7c3aed, #10b981, #7c3aed);
          background-size: 200% 200%;
          animation: vetlogin-gradient 10s ease infinite;
        }
        .vetlogin-blob-1 { animation: vetlogin-blob 9s ease-in-out infinite; }
        .vetlogin-blob-2 { animation: vetlogin-blob 11s ease-in-out infinite reverse; }
        .vetlogin-feature { opacity: 0; animation: vetlogin-fadeup 0.6s ease forwards; }
        .vetlogin-card { animation: vetlogin-fadeup 0.5s ease; }
      `}</style>

      {/* Sol panel: marka + maskotlar (mobilde gizli) */}
      <div className="hidden lg:flex lg:w-1/2 relative vetlogin-hero overflow-hidden">
        <div className="vetlogin-blob-1 absolute w-80 h-80 bg-white/10 rounded-full blur-3xl -top-20 -left-10" />
        <div className="vetlogin-blob-2 absolute w-96 h-96 bg-emerald-300/20 rounded-full blur-3xl bottom-0 right-0" />
        <FloatingPaws />

        <div className="relative z-10 flex flex-col justify-center px-14 text-white w-full">
          <div className="inline-flex items-center gap-1.5 self-start bg-white/15 backdrop-blur-sm rounded-full px-3 py-1 mb-6 text-xs font-medium">
            <PawPrint className="w-3.5 h-3.5" />
            Vet Randevu Sistemi
          </div>
          <h1 className="text-4xl font-bold leading-tight mb-4">
            Evcil Dostların İçin
            <br />
            En İyi Bakım Burada
          </h1>
          <p className="text-violet-100 mb-8 max-w-sm">
            Randevu al, aşı takibini yap, güvenilir veterinerlerle tek platformdan bağlantı kur.
          </p>

          <div className="space-y-4 mb-10">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="vetlogin-feature flex items-center gap-3"
                style={{ animationDelay: `${0.2 + i * 0.15}s` }}
              >
                <div className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0">
                  <f.icon className="w-4 h-4" />
                </div>
                <p className="text-sm text-white/90">{f.text}</p>
              </div>
            ))}
          </div>

          <div className="relative h-36 flex items-end">
            <LottieCat className="w-36 h-36" />
          </div>
        </div>
      </div>

      {/* Sağ panel: giriş formu */}
      <div className="flex-1 flex items-center justify-center bg-white px-4 py-10">
        <div className="w-full max-w-sm vetlogin-card">
          <div className="flex flex-col items-center mb-6 lg:hidden">
            <LottieCat className="w-24 h-24 -mb-1" />
          </div>
          <div className="mb-6 text-center lg:text-left">
            <h1 className="text-2xl font-semibold text-gray-800">Tekrar Hoş Geldin</h1>
            <p className="text-sm text-gray-400 mt-0.5">Hesabına giriş yap</p>
          </div>

          <form onSubmit={handleSubmit}>
            {error && (
              <div className="mb-2 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                {error}
              </div>
            )}
            {needsVerification && (
              <button
                type="button"
                onClick={handleResend}
                className="mb-4 text-xs text-emerald-600 hover:underline font-medium"
              >
                Doğrulama emailini tekrar gönder
              </button>
            )}
            {resendMessage && (
              <div className="mb-4 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg p-2.5">
                {resendMessage}
                {resendLink && (
                  <a
                    href={resendLink}
                    className="block mt-2 font-medium text-emerald-800 bg-white border border-emerald-200 rounded px-3 py-2 break-all hover:bg-emerald-50 transition"
                  >
                    Hesabımı doğrula
                  </a>
                )}
              </div>
            )}

            <label className="block text-sm font-medium text-gray-600 mb-1.5">Email</label>
            <div className="relative mb-4">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition"
              />
            </div>

            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-600">Şifre</label>
              <Link to="/forgot-password" className="text-xs text-emerald-600 hover:underline">
                Şifremi unuttum
              </Link>
            </div>
            <div className="relative mb-6">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-violet-600 to-emerald-600 hover:opacity-90 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition shadow-sm shadow-emerald-200"
            >
              {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
            </button>

            <p className="mt-5 text-sm text-gray-500 text-center">
              Hesabın yok mu?{" "}
              <Link to="/register" className="text-emerald-600 font-medium hover:underline">
                Kayıt ol
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
