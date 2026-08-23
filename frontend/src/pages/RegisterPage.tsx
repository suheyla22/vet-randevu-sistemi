import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { PawPrint, User, Mail, Lock, AlertCircle, Stethoscope, Home, BadgeCheck, MailCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"pet_owner" | "vet_admin">("pet_owner");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [verificationLink, setVerificationLink] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await register({
        fullName,
        email,
        password,
        role,
        licenseNumber: role === "vet_admin" ? licenseNumber : undefined,
      });
      setPendingMessage(result.message);
      setVerificationLink(result.verificationLink ?? null);
    } catch (err: any) {
      setError(err.response?.data?.error ?? "Kayıt başarısız");
    } finally {
      setLoading(false);
    }
  }

  if (pendingMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-4">
        <div className="w-full max-w-sm bg-white p-8 rounded-2xl shadow-sm border border-emerald-100 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4">
            <MailCheck className="w-7 h-7 text-emerald-600" />
          </div>
          <h1 className="text-lg font-semibold text-gray-800 mb-2">Email Adresini Kontrol Et</h1>
          <p className="text-sm text-gray-500 mb-6">{pendingMessage}</p>

          {verificationLink && (
            <div className="mb-6 text-left bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-xs text-amber-800 mb-2">
                Bu ortamda gerçek e-posta gönderimi kısıtlı olduğu için doğrulama bağlantısını doğrudan burada
                gösteriyoruz:
              </p>
              <a
                href={verificationLink}
                className="block text-xs font-medium text-emerald-700 bg-white border border-emerald-200 rounded px-3 py-2 break-all hover:bg-emerald-50 transition"
              >
                Hesabımı doğrula
              </a>
            </div>
          )}

          <Link
            to="/login"
            className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition"
          >
            Giriş sayfasına dön
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-200 mb-3">
            <PawPrint className="w-7 h-7 text-white" strokeWidth={2.5} />
          </div>
          <h1 className="text-xl font-semibold text-gray-800">Hesap Oluştur</h1>
          <p className="text-sm text-gray-400">Vet Randevu Sistemi'ne katıl</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-emerald-100">
          {error && (
            <div className="mb-4 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <label className="block text-sm font-medium text-gray-600 mb-1.5">Ad Soyad</label>
          <div className="relative mb-4">
            <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
            />
          </div>

          <label className="block text-sm font-medium text-gray-600 mb-1.5">Email</label>
          <div className="relative mb-4">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
            />
          </div>

          <label className="block text-sm font-medium text-gray-600 mb-1.5">Şifre</label>
          <div className="relative mb-4">
            <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
            />
          </div>
          <p className="text-xs text-gray-400 -mt-3 mb-4">En az 8 karakter, en az bir harf ve bir rakam içermeli</p>

          <label className="block text-sm font-medium text-gray-600 mb-2">Hesap Türü</label>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <button
              type="button"
              onClick={() => setRole("pet_owner")}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-lg border text-sm font-medium transition ${
                role === "pet_owner"
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              <Home className="w-5 h-5" />
              Hayvan Sahibi
            </button>
            <button
              type="button"
              onClick={() => setRole("vet_admin")}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-lg border text-sm font-medium transition ${
                role === "vet_admin"
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              <Stethoscope className="w-5 h-5" />
              Veteriner
            </button>
          </div>

          {role === "vet_admin" && (
            <>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Lisans Numarası</label>
              <div className="relative mb-2">
                <BadgeCheck className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  required
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
                />
              </div>
              <p className="text-xs text-gray-400 mb-4">
                Veteriner hesapları klinik yöneticisi onayladıktan sonra aktif olur.
              </p>
            </>
          )}

          <label className="flex items-start gap-2 text-xs text-gray-500 mb-4 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 accent-emerald-600"
            />
            <span>
              <Link to="/privacy" target="_blank" className="text-emerald-600 hover:underline">
                Gizlilik Politikası ve Kullanım Şartları
              </Link>
              'nı okudum, verilerimin belirtilen amaçlarla işlenmesini kabul ediyorum.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading || !consent}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition shadow-sm shadow-emerald-200 mt-2"
          >
            {loading ? "Kaydediliyor..." : "Kayıt Ol"}
          </button>

          <p className="mt-5 text-sm text-gray-500 text-center">
            Zaten hesabın var mı?{" "}
            <Link to="/login" className="text-emerald-600 font-medium hover:underline">
              Giriş yap
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
