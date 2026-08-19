import { useEffect, useState, type FormEvent } from "react";
import { useParams, Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Stethoscope, Building2, MapPin, Star, MessageSquare, AlertCircle, ArrowRight } from "lucide-react";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { SkeletonBlock } from "../../components/Skeleton";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface VetDetail {
  id: string;
  fullName: string;
  specialty: string | null;
  clinicName: string | null;
  bio: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  averageRating: number | null;
  reviewCount: number;
}

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  owner: { fullName: string };
}

function Stars({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`w-4 h-4 ${n <= Math.round(value) ? "text-amber-400 fill-amber-400" : "text-gray-200"}`}
        />
      ))}
    </div>
  );
}

export function VetProfilePage() {
  const { vetId } = useParams<{ vetId: string }>();
  const { user } = useAuth();
  const [vet, setVet] = useState<VetDetail | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function load() {
    const [vetRes, reviewsRes] = await Promise.all([
      api.get(`/vets/${vetId}`),
      api.get(`/vets/${vetId}/reviews`),
    ]);
    setVet(vetRes.data.vet);
    setReviews(reviewsRes.data.reviews);
  }

  useEffect(() => {
    load();
  }, [vetId]);

  async function handleReviewSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post(`/vets/${vetId}/reviews`, { rating, comment: comment || undefined });
      setSubmitted(true);
      setComment("");
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error ?? "Yorum eklenemedi");
    }
  }

  if (!vet)
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <SkeletonBlock style={{ height: 120 }} />
        <SkeletonBlock style={{ height: 220 }} />
        <SkeletonBlock style={{ height: 160 }} />
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
              <Stethoscope className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-800">{vet.fullName}</h1>
              <p className="text-sm text-gray-400 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                {vet.clinicName ?? "Klinik bilgisi yok"}
                {vet.specialty ? ` · ${vet.specialty}` : ""}
              </p>
            </div>
          </div>
          <Link
            to={`/vets/${vetId}/book`}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-sm shadow-emerald-200 transition shrink-0"
          >
            Randevu Al
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {vet.bio && <p className="text-sm text-gray-600 mb-4">{vet.bio}</p>}

        <div className="flex items-center gap-2">
          <Stars value={vet.averageRating ?? 0} />
          <span className="text-sm text-gray-500">
            {vet.averageRating ? vet.averageRating.toFixed(1) : "Henüz puan yok"}
            {vet.reviewCount > 0 && ` (${vet.reviewCount} yorum)`}
          </span>
        </div>
      </div>

      {vet.latitude != null && vet.longitude != null && (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-emerald-100 mb-6">
          <h2 className="flex items-center gap-2 font-medium text-gray-800 mb-3">
            <MapPin className="w-4 h-4 text-emerald-600" />
            {vet.address ?? "Konum"}
          </h2>
          <div className="rounded-xl overflow-hidden" style={{ height: 220 }}>
            <MapContainer
              center={[vet.latitude, vet.longitude]}
              zoom={15}
              style={{ height: "100%", width: "100%" }}
              scrollWheelZoom={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[vet.latitude, vet.longitude]} icon={markerIcon} />
            </MapContainer>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100">
        <h2 className="flex items-center gap-2 font-medium text-gray-800 mb-4">
          <MessageSquare className="w-4 h-4 text-emerald-600" />
          Yorumlar
        </h2>

        {user?.role === "pet_owner" && (
          <form onSubmit={handleReviewSubmit} className="mb-5 pb-5 border-b border-gray-100">
            {error && (
              <div className="mb-3 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                {error}
              </div>
            )}
            {submitted && !error && (
              <div className="mb-3 text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg p-3">
                Yorumun kaydedildi, teşekkürler!
              </div>
            )}
            <div className="flex items-center gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(n)}>
                  <Star
                    className={`w-5 h-5 ${n <= rating ? "text-amber-400 fill-amber-400" : "text-gray-200"}`}
                  />
                </button>
              ))}
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Deneyimini paylaş (opsiyonel)..."
              rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              Yorumu Gönder
            </button>
            <p className="text-xs text-gray-400 mt-2">
              Sadece bu veterinerle tamamlanmış randevusu olanlar yorum yapabilir.
            </p>
          </form>
        )}

        {reviews.length === 0 ? (
          <p className="text-gray-400 text-sm">Henüz yorum yok.</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r.id}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-gray-800">{r.owner.fullName}</p>
                  <span className="text-xs text-gray-400">
                    {new Date(r.createdAt).toLocaleDateString("tr-TR")}
                  </span>
                </div>
                <Stars value={r.rating} />
                {r.comment && <p className="text-sm text-gray-600 mt-1">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
