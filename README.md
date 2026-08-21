# Veteriner Randevu ve Takip Sistemi

Hayvan sahiplerinin veteriner randevusu alabildiği, veterinerlerin müsaitliklerini yönetip randevuları takip edebildiği, tam işlevsel bir randevu ve muayene kayıt sistemi.

## Teknoloji Yığını

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + React Router
- **Harita**: Leaflet + OpenStreetMap (ücretsiz, API anahtarı gerektirmez)
- **Backend**: Node.js + Express + TypeScript
- **Veritabanı**: PostgreSQL
- **ORM**: Prisma (driver adapter mimarisiyle, `@prisma/adapter-pg`)
- **Authentication**: JWT (access + refresh token), bcrypt ile şifre hashleme
- **Doğrulama**: zod
- **Test**: Jest + Supertest

## Gereksinimler

- Node.js 20+
- PostgreSQL 17+ (yerel kurulum ya da erişilebilir bir sunucu)

## Kurulum

### 1. Veritabanı

PostgreSQL kuruluysa, projeye özel bir veritabanı oluştur:

```bash
psql -U postgres -c "CREATE DATABASE vet_randevu_db;"
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# .env dosyasını aç, DATABASE_URL'deki şifreyi kendi PostgreSQL şifrenle değiştir
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Backend `http://localhost:3000` adresinde çalışır.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend `http://localhost:5173` adresinde çalışır (backend'e `/api` proxy'si `vite.config.ts` içinde tanımlı, ekstra ayar gerekmez).

## Ortam Değişkenleri (`backend/.env`)

| Değişken | Açıklama |
|---|---|
| `DATABASE_URL` | PostgreSQL bağlantı adresi (`postgresql://user:pass@host:port/db`) |
| `PORT` | Backend'in dinleyeceği port (varsayılan 3000) |
| `JWT_ACCESS_SECRET` | Access token imzalama anahtarı |
| `JWT_REFRESH_SECRET` | Refresh token imzalama anahtarı |
| `FRONTEND_URL` | Doğrulama/sıfırlama e-postalarındaki bağlantıların işaret ettiği adres (varsayılan `http://localhost:5173`) |
| `BREVO_API_KEY` / `BREVO_SENDER_EMAIL` / `BREVO_SENDER_NAME` | En önerilen email gönderim yöntemi (bkz. aşağıdaki "Email Gönderimi" bölümü) |
| `RESEND_API_KEY` / `RESEND_FROM` | Alternatif email gönderim yöntemi — sadece hesap sahibinin kendi adresine gönderebilir |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | Alternatif: klasik SMTP. `BREVO_API_KEY`/`RESEND_API_KEY` tanımlıysa bu ayarlar dikkate alınmaz |

Gerçek `.env` dosyası git'e eklenmez, sadece placeholder değerler içeren `.env.example` eklenir.

## Email Gönderimi

**Öncelik sırası:** `BREVO_API_KEY` tanımlıysa → Brevo (HTTP API) kullanılır. Değilse `RESEND_API_KEY` tanımlıysa → Resend kullanılır. Değilse `SMTP_HOST` tanımlıysa → klasik SMTP kullanılır. Hiçbiri tanımlı değilse → hiçbir ağ isteği yapılmaz, bağlantı backend konsoluna yazdırılır.

**Neden HTTP API'ler (Brevo/Resend) önerilir:** Birçok ev/kurumsal ağ, SMTP portlarını (587/465/25) tamamen engeller — bu engel varsa Gmail dahil hiçbir SMTP sağlayıcısı çalışmaz. Bu servislerin HTTP API'si normal 443 (HTTPS) portunu kullandığı için bu kısıtlamadan etkilenmez.

**Brevo (önerilen — domain almadan herkese gönderim):**
1. [brevo.com](https://brevo.com)'da ücretsiz hesap aç
2. **Senders, Domains & Dedicated IPs → Senders → Add a Sender**'dan kendi gerçek email adresini (Gmail/iCloud/vb.) ekle, adresine gelen 6 haneli kodla doğrula — domain gerekmez
3. **Settings → SMTP & API → API Keys**'den bir anahtar oluştur
4. `.env` dosyasına ekle: `BREVO_API_KEY=xkeysib-...`, `BREVO_SENDER_EMAIL=doğruladığın@adresin.com`
5. Günde 300 mail ücretsiz, **herhangi bir alıcıya** (Gmail, Hotmail, iCloud, ne olursa olsun) gönderim yapılabilir

**Resend (alternatif — sadece hesap sahibinin kendi adresine):**
1. [resend.com](https://resend.com)'da ücretsiz hesap aç, **API Keys**'den bir anahtar oluştur
2. `.env` dosyasına `RESEND_API_KEY=re_...` olarak ekle
3. **Önemli sınırlama:** Resend'in ücretsiz/doğrulanmamış modunda e-postalar sadece hesabı açan adrese gidebilir. Rastgele kullanıcılara gerçekten göndermek için Resend'de bir alan adı (domain) doğrulaman gerekir.

**Yedek plan — hiçbiri yapılandırılmamışsa/başarısız olursa:** Bu proje, gerçek gönderim başarısız olduğunda (örn. Resend sandbox kısıtlaması, hiçbir servis yapılandırılmamış) backend API cevabına doğrulama/sıfırlama bağlantısını `verificationLink` / `resetLink` alanı olarak ekler; frontend de bunu kullanıcıya doğrudan tıklanabilir bir buton olarak gösterir. Böylece Brevo kurulmasa bile sınırsız sayıda kullanıcı kayıt olup kendini doğrulayabilir. Gerçek email başarıyla giderse bu buton hiç görünmez, normal "gelen kutunu kontrol et" mesajı yeterli olur.

## Demo Hesapları

`npx prisma db seed` çalıştırıldıktan sonra:

| Rol | Email | Şifre |
|---|---|---|
| Veteriner (onaylı) | `elif@vetklinik.com` | `sifre123` |
| Hayvan Sahibi | `mehmet@example.com` | `sifre123` |
| Klinik Yöneticisi (admin) | `admin@vetklinik.com` | `sifre123` |

Seed ayrıca veterinere Pazartesi-Cuma 09:00-17:00 haftalık müsaitlik ve hayvan sahibine 2 hayvan (Boncuk, Duman) ekler. Admin hesabı `isAdmin` bayrağıyla işaretlidir; rolü `pet_owner` olsa da giriş yapınca sadece "Onay Bekleyenler" ekranını görür. Üç demo hesap da `emailVerified: true` ile gelir, ekstra doğrulama adımı gerekmez.

## API Endpoint Listesi

Tüm `/api/*` endpoint'leri (auth hariç) `Authorization: Bearer <accessToken>` başlığı gerektirir.

### Auth
| Metod | Yol | Açıklama |
|---|---|---|
| POST | `/api/auth/register` | Kayıt. Hiçbir rol için token dönmez — önce email doğrulaması (`vet_admin` için ayrıca admin onayı) gerekir |
| POST | `/api/auth/login` | Giriş. Doğrulanmamış email 403 (`code: EMAIL_NOT_VERIFIED`), onaylanmamış veteriner 403 döner |
| POST | `/api/auth/verify-email` | `{ token }` — kayıt sırasında gönderilen bağlantıdaki token'ı doğrular |
| POST | `/api/auth/resend-verification` | `{ email }` — doğrulama emailini tekrar gönderir |
| POST | `/api/auth/forgot-password` | `{ email }` — şifre sıfırlama bağlantısı gönderir (hesap var/yok fark etmeksizin aynı cevap) |
| POST | `/api/auth/reset-password` | `{ token, password }` — yeni şifreyi kaydeder |
| POST | `/api/auth/refresh` | Access token yenileme |

### Admin — `isAdmin: true`
| Metod | Yol | Açıklama |
|---|---|---|
| GET | `/api/admin/vets/pending` | Onay bekleyen veteriner kayıtlarını listele |
| PUT | `/api/admin/vets/:id/approve` | Veteriner kaydını onayla |
| DELETE | `/api/admin/vets/:id` | Bekleyen kaydı reddet (hesabı siler) |

### Hayvanlar (Pets) — `pet_owner`
| Metod | Yol | Açıklama |
|---|---|---|
| POST | `/api/pets` | Hayvan ekle |
| GET | `/api/pets` | Kendi hayvanlarını listele |
| GET | `/api/pets/:id` | Tek hayvan detayı |
| PUT | `/api/pets/:id` | Hayvan bilgisi güncelle |
| GET | `/api/pets/:id/medical-history` | Hayvanın muayene geçmişi (owner: kendi hayvanı, vet: kendi kliniğindeki kayıtlar) |
| GET | `/api/pets/search?q=` | İsimle hayvan arama (`vet_admin`) |

### Veterinerler
| Metod | Yol | Açıklama |
|---|---|---|
| GET | `/api/vets` | Onaylı veterinerleri listele (konum bilgisiyle, harita için) |
| GET | `/api/vets/:vetId` | Herkese açık profil: klinik, konum, ortalama puan |
| GET | `/api/vets/:vetId/availability` | Bir veterinerin müsaitlik bloklarını görüntüle |
| GET | `/api/vets/:vetId/booked-slots?date=` | O tarihte dolu (iptal edilmemiş) randevu saatleri — randevu ekranında dolu/boş göstermek için |
| GET | `/api/vets/:vetId/reviews` | Veterinere ait yorumları listele |
| POST | `/api/vets/:vetId/reviews` | Yorum ekle/güncelle (`pet_owner`, sadece tamamlanmış randevusu varsa) |
| GET | `/api/vets/me/profile` | Kendi klinik profilini getir (`vet_admin`) |
| PUT | `/api/vets/me/profile` | Klinik/uzmanlık/konum bilgisini güncelle (`vet_admin`) |

### Müsaitlik (Availability) — `vet_admin`
| Metod | Yol | Açıklama |
|---|---|---|
| POST | `/api/availability` | Müsaitlik bloğu ekle (haftalık ya da istisna gün) |
| GET | `/api/availability` | Kendi müsaitlik bloklarını listele |
| DELETE | `/api/availability/:id` | Müsaitlik bloğu sil |

### Randevular (Appointments)
| Metod | Yol | Rol | Açıklama |
|---|---|---|---|
| POST | `/api/appointments` | `pet_owner` | Randevu oluştur. `type` alanı zorunlu (`asi`, `rutin_kontrol`, `tuy_bakim`, `dis_bakimi`, `parazit_tedavisi`, `kisirlastirma`, `hastalik_yaralanma`, `diger`), çakışma kontrolü ile |
| GET | `/api/appointments` | her ikisi | Kendi randevularını listele |
| GET | `/api/appointments/summary?period=today\|week` | `vet_admin` | Günün/haftanın işlemlerini türe göre sayısı ve ortalama süresiyle özetler |
| GET | `/api/appointments/:id` | her ikisi | Randevu detayı |
| PUT | `/api/appointments/:id/cancel` | `pet_owner` | Randevu iptali (en az 2 saat kala) |
| PUT | `/api/appointments/:id/status` | `vet_admin` | Durum güncelleme (confirmed/completed/no_show/cancelled) |
| POST | `/api/appointments/:id/medical-record` | `vet_admin` | Tamamlanmış randevuya muayene kaydı ekle (sadece bir kez, değiştirilemez) |

## İş Kuralları

- **Randevu çakışması**: PostgreSQL advisory lock (`pg_advisory_xact_lock`) ile transaction içinde kontrol edilir — eşzamanlı gelen isteklerde bile aynı zaman dilimine iki randevu açılamaz. `backend/tests/appointment.conflict.test.ts` içinde 10 eşzamanlı istekle test edilmiştir.
- **Müsaitlik dışı randevu**: Veterinerin tanımladığı haftalık/istisna müsaitlik bloklarının dışında randevu oluşturulamaz.
- **Tıbbi kayıt bütünlüğü**: `MedicalRecord` için hiçbir update/delete endpoint'i yoktur — sadece `create`.
- **Yetkilendirme**: Her endpoint sahiplik (ownership) kontrolü yapar; bir kullanıcı başkasının hayvanına/randevusuna erişemez.
- **İptal kuralı**: Hayvan sahibi randevusunu ancak randevu saatine en az 2 saat kalana kadar iptal edebilir.
- **Email doğrulama**: Hiçbir hesap (rolü ne olursa olsun) email adresini doğrulamadan giriş yapamaz. Doğrulama token'ı 24 saat geçerlidir.
- **Şifre sıfırlama**: Sıfırlama token'ı 1 saat geçerlidir, kullanıldıktan sonra geçersiz olur. `forgot-password` endpoint'i her zaman aynı genel mesajı döner (kayıtlı email listesinin dışarıdan tahmin edilmesini — user enumeration — engellemek için).
- **Veteriner onayı**: Kayıt sırasında `vet_admin` rolü seçilirse hesap `isApproved: false` ile oluşur, email doğrulansa bile admin onaylamadan giriş yapamaz. Sadece `isAdmin: true` olan bir hesap onaylayabilir/reddedebilir.
- **Yorum yetkisi**: Bir hayvan sahibi, ancak o veterinerle `completed` durumunda bir randevusu varsa yorum/puan bırakabilir (sahte yorumları engellemek için).
- **Konum**: Veteriner kendi konumunu `Müsaitlik Ayarları` sayfasındaki haritaya tıklayarak seçer (adres yazıp geocoding yapmaya gerek yok); bu konum hem "Harita" sayfasında hem kendi profil sayfasında görünür.

## Testler

```bash
cd backend
npm test
```

`tests/appointment.conflict.test.ts`, müsaitlik içi/dışı randevu oluşturma, çakışan randevunun reddedilmesi (409) ve 10 eşzamanlı isteğin yalnızca birinin başarılı olduğunu (race condition testi) doğrular. Testler kendi oluşturdukları veriyi sonunda temizler.

## Proje Yapısı

```
vet-randevu-sistemi/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Veri modeli (User, Pet, Appointment, ...)
│   │   ├── migrations/
│   │   └── seed.ts
│   ├── src/
│   │   ├── app.ts              # Express app (test edilebilir)
│   │   ├── index.ts            # Sunucuyu başlatır
│   │   ├── lib/                # prisma client, jwt, email, zaman yardımcıları
│   │   ├── middleware/         # authenticate, requireRole
│   │   ├── routes/             # auth, admin, pet, vet, availability, appointment
│   │   └── validators/         # zod şemaları
│   └── tests/
└── frontend/
    └── src/
        ├── api/client.ts       # axios + token interceptor
        ├── context/AuthContext.tsx
        ├── components/         # Layout, ProtectedRoute
        └── pages/
            ├── owner/          # Hayvanlarım, Veteriner Seç, Harita, Veteriner Profili, Randevu Al, Randevularım
            ├── vet/            # Takvim, Müsaitlik (+konum haritası), Randevu Detayı, Hayvan Geçmişi
            └── admin/          # Onay Bekleyen Veterinerler
```
