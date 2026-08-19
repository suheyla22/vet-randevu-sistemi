import { useEffect, useState, type FormEvent } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Building2, CheckCircle2, AlertCircle, Trash2, CalendarOff, Clock3, MapPin } from "lucide-react";
import { api } from "../../api/client";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const DEFAULT_CENTER: [number, number] = [41.0082, 28.9784]; // İstanbul, konum seçilene kadar varsayılan

function LocationPicker({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

interface AvailabilitySlot {
  id: string;
  weekday: number | null;
  date: string | null;
  startTime: string;
  endTime: string;
  isException: boolean;
}

const WEEKDAY_NAMES = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

export function AvailabilitySettingsPage() {
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [profile, setProfile] = useState({
    specialty: "",
    clinicName: "",
    bio: "",
    address: "",
    latitude: null as number | null,
    longitude: null as number | null,
  });
  const [profileSaved, setProfileSaved] = useState(false);

  const [mode, setMode] = useState<"weekly" | "exception">("weekly");
  const [weekday, setWeekday] = useState("1");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");

  async function loadSlots() {
    setLoading(true);
    const { data } = await api.get("/availability");
    setSlots(data.slots);
    setLoading(false);
  }

  async function loadProfile() {
    const { data } = await api.get("/vets/me/profile");
    if (data.profile) {
      setProfile({
        specialty: data.profile.specialty ?? "",
        clinicName: data.profile.clinicName ?? "",
        bio: data.profile.bio ?? "",
        address: data.profile.address ?? "",
        latitude: data.profile.latitude ?? null,
        longitude: data.profile.longitude ?? null,
      });
    }
  }

  useEffect(() => {
    loadSlots();
    loadProfile();
  }, []);

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    await api.put("/vets/me/profile", {
      specialty: profile.specialty,
      clinicName: profile.clinicName,
      bio: profile.bio,
      address: profile.address,
      latitude: profile.latitude ?? undefined,
      longitude: profile.longitude ?? undefined,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  }

  async function handleAddSlot(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const payload =
        mode === "weekly"
          ? { weekday: Number(weekday), startTime, endTime, isException: false }
          : { date, startTime, endTime, isException: true };
      await api.post("/availability", payload);
      await loadSlots();
    } catch (err: any) {
      setError(err.response?.data?.error ?? "Eklenemedi");
    }
  }

  async function handleDelete(id: string) {
    await api.delete(`/availability/${id}`);
    await loadSlots();
  }

  const weeklySlots = slots.filter((s) => !s.isException);
  const exceptionSlots = slots.filter((s) => s.isException);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">Müsaitlik Ayarları</h1>
        <p className="text-sm text-gray-400 mt-0.5">Klinik bilgini ve çalışma saatlerini yönet</p>
      </div>

      <form onSubmit={handleProfileSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100 mb-6">
        <h2 className="flex items-center gap-2 font-medium text-gray-800 mb-4">
          <Building2 className="w-4 h-4 text-emerald-600" />
          Klinik Bilgisi
        </h2>
        {profileSaved && (
          <div className="mb-4 flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg p-3">
            <CheckCircle2 className="w-4 h-4" />
            Kaydedildi
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Klinik Adı</label>
            <input
              value={profile.clinicName}
              onChange={(e) => setProfile({ ...profile, clinicName: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Uzmanlık</label>
            <input
              value={profile.specialty}
              onChange={(e) => setProfile({ ...profile, specialty: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
        </div>

        <label className="block text-sm font-medium text-gray-600 mb-1.5">Adres</label>
        <input
          value={profile.address}
          onChange={(e) => setProfile({ ...profile, address: e.target.value })}
          placeholder="Örn. Bağdat Cad. No:12, Kadıköy"
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />

        <label className="flex items-center gap-1.5 text-sm font-medium text-gray-600 mb-1.5">
          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
          Konum (haritaya tıklayarak seç)
        </label>
        <div className="rounded-lg overflow-hidden border border-gray-200 mb-4" style={{ height: 220 }}>
          <MapContainer
            center={
              profile.latitude != null && profile.longitude != null
                ? [profile.latitude, profile.longitude]
                : DEFAULT_CENTER
            }
            zoom={profile.latitude != null ? 15 : 11}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <LocationPicker onPick={(lat, lng) => setProfile({ ...profile, latitude: lat, longitude: lng })} />
            {profile.latitude != null && profile.longitude != null && (
              <Marker position={[profile.latitude, profile.longitude]} icon={markerIcon} />
            )}
          </MapContainer>
        </div>
        {profile.latitude != null && (
          <p className="text-xs text-gray-400 mb-4">
            Seçilen konum: {profile.latitude.toFixed(5)}, {profile.longitude!.toFixed(5)}
          </p>
        )}

        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition"
        >
          Kaydet
        </button>
      </form>

      <form onSubmit={handleAddSlot} className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100 mb-6">
        <h2 className="flex items-center gap-2 font-medium text-gray-800 mb-4">
          <Clock3 className="w-4 h-4 text-emerald-600" />
          Müsaitlik Ekle
        </h2>
        {error && (
          <div className="mb-4 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            {error}
          </div>
        )}
        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => setMode("weekly")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium border transition ${
              mode === "weekly"
                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                : "border-gray-200 text-gray-500 hover:border-gray-300"
            }`}
          >
            Haftalık kural
          </button>
          <button
            type="button"
            onClick={() => setMode("exception")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium border transition ${
              mode === "exception"
                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                : "border-gray-200 text-gray-500 hover:border-gray-300"
            }`}
          >
            İstisna gün (tatil/izin)
          </button>
        </div>

        {mode === "weekly" ? (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Gün</label>
            <select
              value={weekday}
              onChange={(e) => setWeekday(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              {WEEKDAY_NAMES.map((name, i) => (
                <option key={i} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Tarih</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Başlangıç Saati</label>
            <input
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Bitiş Saati</label>
            <input
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
        </div>

        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition"
        >
          Ekle
        </button>
      </form>

      {loading ? (
        <p className="text-gray-400 text-sm">Yükleniyor...</p>
      ) : (
        <>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Haftalık Program</h2>
          <div className="grid gap-2 mb-6">
            {weeklySlots.length === 0 ? (
              <p className="text-gray-400 text-sm">Tanımlı değil.</p>
            ) : (
              weeklySlots.map((s) => (
                <div
                  key={s.id}
                  className="bg-white px-4 py-3 rounded-lg border border-gray-100 shadow-sm flex items-center justify-between"
                >
                  <span className="flex items-center gap-2 text-sm text-gray-700">
                    <Clock3 className="w-3.5 h-3.5 text-emerald-500" />
                    {WEEKDAY_NAMES[s.weekday!]} · {s.startTime}–{s.endTime}
                  </span>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="text-gray-400 hover:text-red-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">İstisna Günler</h2>
          <div className="grid gap-2">
            {exceptionSlots.length === 0 ? (
              <p className="text-gray-400 text-sm">Tanımlı değil.</p>
            ) : (
              exceptionSlots.map((s) => (
                <div
                  key={s.id}
                  className="bg-white px-4 py-3 rounded-lg border border-gray-100 shadow-sm flex items-center justify-between"
                >
                  <span className="flex items-center gap-2 text-sm text-gray-700">
                    <CalendarOff className="w-3.5 h-3.5 text-red-400" />
                    {new Date(s.date!).toLocaleDateString("tr-TR")}
                  </span>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="text-gray-400 hover:text-red-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
