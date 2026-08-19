import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PawPrint, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { api } from "../api/client";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  // React StrictMode geliştirmede effect'i bilerek iki kez çalıştırır; token tek
  // kullanımlık olduğu için ikinci çağrı gerçekte başarılı bir doğrulamayı "başarısız"
  // gösterebilir. Bu ref, isteğin sadece bir kez gönderilmesini garanti eder.
  const requested = useRef(false);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Doğrulama bağlantısı geçersiz.");
      return;
    }
    if (requested.current) return;
    requested.current = true;

    api
      .post("/auth/verify-email", { token })
      .then(({ data }) => {
        setStatus("success");
        setMessage(data.message);
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err.response?.data?.error ?? "Doğrulama başarısız oldu.");
      });
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-200 mb-3">
            <PawPrint className="w-7 h-7 text-white" strokeWidth={2.5} />
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-emerald-100 text-center">
          {status === "loading" && (
            <>
              <Loader2 className="w-10 h-10 text-emerald-500 mx-auto mb-4 animate-spin" />
              <p className="text-sm text-gray-500">Doğrulanıyor...</p>
            </>
          )}
          {status === "success" && (
            <>
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              </div>
              <h1 className="text-lg font-semibold text-gray-800 mb-2">Doğrulandı!</h1>
              <p className="text-sm text-gray-500 mb-6">{message}</p>
              <Link
                to="/login"
                className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition"
              >
                Giriş Yap
              </Link>
            </>
          )}
          {status === "error" && (
            <>
              <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-7 h-7 text-red-600" />
              </div>
              <h1 className="text-lg font-semibold text-gray-800 mb-2">Doğrulama Başarısız</h1>
              <p className="text-sm text-gray-500 mb-6">{message}</p>
              <Link to="/login" className="text-sm text-emerald-600 font-medium hover:underline">
                Giriş sayfasına dön
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
