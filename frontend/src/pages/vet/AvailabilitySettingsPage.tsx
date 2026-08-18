import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../api/client";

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

  const [profile, setProfile] = useState({ specialty: "", clinicName: "", bio: "" });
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
      });
    }
  }

  useEffect(() => {
    loadSlots();
    loadProfile();
  }, []);

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    await api.put("/vets/me/profile", profile);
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
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Müsaitlik Ayarları</h1>

      <form onSubmit={handleProfileSubmit} className="bg-white p-6 rounded-xl shadow mb-6">
        <h2 className="font-medium text-gray-800 mb-4">Klinik Bilgisi</h2>
        {profileSaved && (
          <div className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded p-2">
            Kaydedildi
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Klinik Adı</label>
            <input
              value={profile.clinicName}
              onChange={(e) => setProfile({ ...profile, clinicName: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Uzmanlık</label>
            <input
              value={profile.specialty}
              onChange={(e) => setProfile({ ...profile, specialty: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>
        </div>
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded">
          Kaydet
        </button>
      </form>

      <form onSubmit={handleAddSlot} className="bg-white p-6 rounded-xl shadow mb-6">
        <h2 className="font-medium text-gray-800 mb-4">Müsaitlik Ekle</h2>
        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
            {error}
          </div>
        )}
        <div className="flex gap-4 mb-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={mode === "weekly"} onChange={() => setMode("weekly")} />
            Haftalık kural
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" checked={mode === "exception"} onChange={() => setMode("exception")} />
            İstisna gün (tatil/izin)
          </label>
        </div>

        {mode === "weekly" ? (
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">Gün</label>
            <select
              value={weekday}
              onChange={(e) => setWeekday(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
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
            <label className="block text-sm text-gray-600 mb-1">Tarih</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Başlangıç Saati</label>
            <input
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Bitiş Saati</label>
            <input
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>
        </div>

        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded">
          Ekle
        </button>
      </form>

      {loading ? (
        <p className="text-gray-500">Yükleniyor...</p>
      ) : (
        <>
          <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">Haftalık Program</h2>
          <div className="grid gap-2 mb-6">
            {weeklySlots.length === 0 ? (
              <p className="text-gray-400 text-sm">Tanımlı değil.</p>
            ) : (
              weeklySlots.map((s) => (
                <div key={s.id} className="bg-white p-3 rounded-lg shadow flex items-center justify-between">
                  <span className="text-sm text-gray-700">
                    {WEEKDAY_NAMES[s.weekday!]} · {s.startTime}–{s.endTime}
                  </span>
                  <button onClick={() => handleDelete(s.id)} className="text-sm text-red-600 hover:underline">
                    Sil
                  </button>
                </div>
              ))
            )}
          </div>

          <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">İstisna Günler</h2>
          <div className="grid gap-2">
            {exceptionSlots.length === 0 ? (
              <p className="text-gray-400 text-sm">Tanımlı değil.</p>
            ) : (
              exceptionSlots.map((s) => (
                <div key={s.id} className="bg-white p-3 rounded-lg shadow flex items-center justify-between">
                  <span className="text-sm text-gray-700">
                    {new Date(s.date!).toLocaleDateString("tr-TR")}
                  </span>
                  <button onClick={() => handleDelete(s.id)} className="text-sm text-red-600 hover:underline">
                    Sil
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
