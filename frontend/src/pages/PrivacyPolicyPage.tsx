import { Link } from "react-router-dom";
import { PawPrint, ShieldCheck } from "lucide-react";

export function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-emerald-600 font-medium mb-6 hover:underline">
          <PawPrint className="w-4 h-4" /> Vet Randevu Sistemi'ne dön
        </Link>

        <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-8 space-y-8">
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
            <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
            <p>
              Bu metin bir portfolyo/eğitim projesi için hazırlanmış genel bir şablondur, avukat tarafından
              hazırlanmamıştır ve gerçek bir ticari hizmet için hukuki tavsiye yerine geçmez.
            </p>
          </div>

          <section>
            <h1 className="text-xl font-semibold text-gray-800 mb-3">Gizlilik Politikası</h1>
            <div className="space-y-3 text-sm text-gray-600 leading-relaxed">
              <p>
                Hesap oluşturduğunda ad-soyad, email, telefon; hayvan eklediğinde hayvanının adı, türü, cinsi,
                doğum tarihi ve ağırlığı; randevu aldığında randevu tarihi/saati ve randevu sebebi; veteriner
                muayene kaydı girdiğinde teşhis, tedavi ve reçete bilgileri tarafımızca işlenir.
              </p>
              <p>
                Bu veriler yalnızca randevu planlama, hayvanının tıbbi geçmişini takip etme ve hesabını
                yönetme amacıyla kullanılır; üçüncü taraflarla paylaşılmaz veya pazarlama amacıyla işlenmez.
              </p>
              <p>
                Email doğrulama ve şifre sıfırlama bağlantıları göndermek için üçüncü taraf bir email servisi
                (Brevo) kullanılır; bu servise yalnızca email adresin ve gönderilecek bağlantı aktarılır.
              </p>
              <p>
                KVKK kapsamında verilerine erişme, düzeltme ya da silinmesini talep etme hakkına sahipsin. Bu
                tür bir talep için hesabındaki iletişim bilgilerinden bize ulaşabilirsin.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Kullanım Şartları</h2>
            <div className="space-y-3 text-sm text-gray-600 leading-relaxed">
              <p>
                Hesabının güvenliğinden (şifreni gizli tutmaktan) sen sorumlusun. Veteriner hesabı açarken
                girdiğin lisans numarasının doğruluğundan sen sorumlusun; yanlış/sahte bilgi verilmesi hesabın
                askıya alınmasına neden olabilir.
              </p>
              <p>
                Bu platform üzerinden görüntülenen bakım/aşı takvimi bilgileri genel rehber niteliğindedir,
                profesyonel veteriner tavsiyesinin yerini tutmaz. Kesin teşhis ve tedavi kararları için mutlaka
                bir veterinere danışılmalıdır.
              </p>
              <p>Bu bir portfolyo/demo projesidir; hizmet kesintisi ya da veri kaybı için herhangi bir garanti verilmez.</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
