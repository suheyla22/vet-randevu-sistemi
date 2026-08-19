import { useEffect, useState, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CalendarClock, CheckCircle2, AlertCircle, PawPrint } from "lucide-react";
import { api } from "../../api/client";

interface Pet {
  id: string;
  name: string;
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

export function BookAppointmentPage() {
  const { vetId } = useParams<{ vetId: string }>();
  const navigate = useNavigate();

  const [pets, setPets] = useState<Pet[]>([]);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [petId, setPetId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/pets").then(({ data }) => setPets(data.pets));
    api.get(`/vets/${vetId}/availability`).then(({ data }) => setSlots(data.slots));
  }, [vetId]);

  const selectedDateWeekday = date ? new Date(date + "T00:00:00Z").getUTCDay() : null;
  const isBlockedByException = slots.some(
    (s) => s.isException && s.date?.slice(0, 10) === date
  );
  const matchingWindow = slots.find(
    (s) =>
      !s.isException &&
      ((s.weekday === selectedDateWeekday) || s.date?.slice(0, 10) === date)
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.post("/appointments", {
        petId,
        vetId,
        date,
        startTime,
        reason: reason || undefined,
      });
      setSuccess(true);
      setTimeout(() => navigate("/appointments"), 1200);
    } catch (err: any) {
      const status = err.response?.status;
      if (status === 409) {
        setError("Bu saat dolu — veterinerin başka bir randevusu var. Lütfen başka bir saat seçin.");
      } else {
        setError(err.response?.data?.error ?? "Randevu oluşturulamadı");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">Randevu Al</h1>
        <p className="text-sm text-gray-400 mt-0.5">Hayvanını, tarihi ve saati seç</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100">
        {error && (
          <div className="mb-4 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 flex items-start gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg p-3">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            Randevu oluşturuldu! Yönlendiriliyorsunuz...
          </div>
        )}

        <label className="block text-sm font-medium text-gray-600 mb-1.5">Hayvan</label>
        <div className="relative mb-4">
          <PawPrint className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            required
            value={petId}
            onChange={(e) => setPetId(e.target.value)}
            className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <option value="">Seçiniz</option>
            {pets.map((pet) => (
              <option key={pet.id} value={pet.id}>
                {pet.name}
              </option>
            ))}
          </select>
        </div>

        <label className="block text-sm font-medium text-gray-600 mb-1.5">Tarih</label>
        <input
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />

        {date && (
          <div
            className={`flex items-center gap-1.5 text-xs mb-4 px-3 py-2 rounded-lg ${
              isBlockedByException || !matchingWindow
                ? "bg-red-50 text-red-600"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            <CalendarClock className="w-3.5 h-3.5 shrink-0" />
            {isBlockedByException ? (
              <span>Veteriner bu tarihte müsait değil (izin/tatil).</span>
            ) : matchingWindow ? (
              <span>
                {WEEKDAY_NAMES[selectedDateWeekday!]} günü {matchingWindow.startTime}–{matchingWindow.endTime} arası
                müsait
              </span>
            ) : (
              <span>Veteriner bu gün için müsaitlik tanımlamamış.</span>
            )}
          </div>
        )}

        <label className="block text-sm font-medium text-gray-600 mb-1.5">Saat</label>
        <input
          type="time"
          required
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          min={matchingWindow?.startTime}
          max={matchingWindow?.endTime}
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />

        <label className="block text-sm font-medium text-gray-600 mb-1.5">Randevu Sebebi</label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-6 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          rows={3}
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition shadow-sm shadow-emerald-200"
        >
          {submitting ? "Gönderiliyor..." : "Randevuyu Onayla"}
        </button>
      </form>
    </div>
  );
}
