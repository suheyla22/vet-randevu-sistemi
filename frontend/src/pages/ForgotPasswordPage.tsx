import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { PawPrint, Mail, MailCheck } from "lucide-react";
import { api } from "../api/client";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetLink, setResetLink] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      setResetLink(data.resetLink ?? null);
    } finally {
      setLoading(false);
      setSent(true);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-200 mb-3">
            <PawPrint className="w-7 h-7 text-white" strokeWidth={2.5} />
          </div>
          <h1 className="text-xl font-semibold text-gray-800">Şifremi Unuttum</h1>
          <p className="text-sm text-gray-400">Sıfırlama bağlantısı email'ine gönderilsin</p>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-emerald-100">
          {sent ? (
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <MailCheck className="w-7 h-7 text-emerald-600" />
              </div>
              <p className="text-sm text-gray-600 mb-6">
                Eğer bu email kayıtlıysa, şifre sıfırlama bağlantısı gönderildi. Gelen kutunu kontrol et.
              </p>

              {resetLink && (
                <div className="mb-6 text-left bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <p className="text-xs text-amber-800 mb-2">
                    Bu ortamda gerçek e-posta gönderimi kısıtlı olduğu için sıfırlama bağlantısını doğrudan burada
                    gösteriyoruz:
                  </p>
                  <a
                    href={resetLink}
                    className="block text-xs font-medium text-emerald-700 bg-white border border-emerald-200 rounded px-3 py-2 break-all hover:bg-emerald-50 transition"
                  >
                    Şifremi sıfırla
                  </a>
                </div>
              )}

              <Link to="/login" className="text-sm text-emerald-600 font-medium hover:underline">
                Giriş sayfasına dön
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Email</label>
              <div className="relative mb-6">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition shadow-sm shadow-emerald-200"
              >
                {loading ? "Gönderiliyor..." : "Sıfırlama Bağlantısı Gönder"}
              </button>
              <p className="mt-5 text-sm text-gray-500 text-center">
                <Link to="/login" className="text-emerald-600 font-medium hover:underline">
                  Giriş sayfasına dön
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
