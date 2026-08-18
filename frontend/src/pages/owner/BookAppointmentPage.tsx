import { useEffect, useState, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Randevu Al</h1>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow">
        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded p-2">
            Randevu oluşturuldu! Yönlendiriliyorsunuz...
          </div>
        )}

        <label className="block text-sm text-gray-600 mb-1">Hayvan</label>
        <select
          required
          value={petId}
          onChange={(e) => setPetId(e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
        >
          <option value="">Seçiniz</option>
          {pets.map((pet) => (
            <option key={pet.id} value={pet.id}>
              {pet.name}
            </option>
          ))}
        </select>

        <label className="block text-sm text-gray-600 mb-1">Tarih</label>
        <input
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
        />

        {date && (
          <p className="text-xs mb-4">
            {isBlockedByException ? (
              <span className="text-red-600">Veteriner bu tarihte müsait değil (izin/tatil).</span>
            ) : matchingWindow ? (
              <span className="text-green-600">
                {WEEKDAY_NAMES[selectedDateWeekday!]} günü {matchingWindow.startTime}–{matchingWindow.endTime}
                {" "}arası müsait
              </span>
            ) : (
              <span className="text-red-600">Veteriner bu gün için müsaitlik tanımlamamış.</span>
            )}
          </p>
        )}

        <label className="block text-sm text-gray-600 mb-1">Saat</label>
        <input
          type="time"
          required
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          min={matchingWindow?.startTime}
          max={matchingWindow?.endTime}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
        />

        <label className="block text-sm text-gray-600 mb-1">Randevu Sebebi</label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2 mb-6"
          rows={3}
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2 rounded"
        >
          {submitting ? "Gönderiliyor..." : "Randevuyu Onayla"}
        </button>
      </form>
    </div>
  );
}
