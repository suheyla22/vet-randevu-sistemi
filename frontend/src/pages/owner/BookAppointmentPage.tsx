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

interface BookedSlot {
  startTime: string;
  endTime: string;
}

const WEEKDAY_NAMES = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const SLOT_MINUTES = 30; // her randevu bloğunun süresi

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Müsaitlik penceresini SLOT_MINUTES'lık bloklara böler
function generateSlots(windowStart: string, windowEnd: string): string[] {
  const result: string[] = [];
  let cursor = timeToMinutes(windowStart);
  const end = timeToMinutes(windowEnd);
  while (cursor + SLOT_MINUTES <= end) {
    result.push(minutesToTime(cursor));
    cursor += SLOT_MINUTES;
  }
  return result;
}

export function BookAppointmentPage() {
  const { vetId } = useParams<{ vetId: string }>();
  const navigate = useNavigate();

  const [pets, setPets] = useState<Pet[]>([]);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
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

  useEffect(() => {
    setStartTime("");
    if (!date) {
      setBookedSlots([]);
      return;
    }
    api.get(`/vets/${vetId}/booked-slots`, { params: { date } }).then(({ data }) => setBookedSlots(data.slots));
  }, [vetId, date]);

  const selectedDateWeekday = date ? new Date(date + "T00:00:00Z").getUTCDay() : null;
  const isBlockedByException = slots.some(
    (s) => s.isException && s.date?.slice(0, 10) === date
  );
  const matchingWindow = slots.find(
    (s) =>
      !s.isException &&
      ((s.weekday === selectedDateWeekday) || s.date?.slice(0, 10) === date)
  );

  const timeSlots = matchingWindow ? generateSlots(matchingWindow.startTime, matchingWindow.endTime) : [];

  function isSlotTaken(slotStart: string): boolean {
    const slotEnd = minutesToTime(timeToMinutes(slotStart) + SLOT_MINUTES);
    return bookedSlots.some((b) => b.startTime < slotEnd && b.endTime > slotStart);
  }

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
        durationMinutes: SLOT_MINUTES,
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

        {matchingWindow && !isBlockedByException && (
          <>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Saat</label>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {timeSlots.map((slot) => {
                const taken = isSlotTaken(slot);
                const selected = startTime === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={taken}
                    onClick={() => setStartTime(slot)}
                    className={`text-sm py-2 rounded-lg border font-medium transition ${
                      taken
                        ? "bg-red-50 border-red-100 text-red-400 cursor-not-allowed line-through"
                        : selected
                          ? "bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-200"
                          : "bg-white border-gray-200 text-gray-700 hover:border-emerald-400"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-400 mb-4">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-red-100 border border-red-200 inline-block" />
                Dolu
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" />
                Seçili
              </span>
            </div>
          </>
        )}

        <label className="block text-sm font-medium text-gray-600 mb-1.5">Randevu Sebebi</label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-6 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          rows={3}
        />

        <button
          type="submit"
          disabled={submitting || !startTime}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition shadow-sm shadow-emerald-200"
        >
          {submitting ? "Gönderiliyor..." : "Randevuyu Onayla"}
        </button>
      </form>
    </div>
  );
}
