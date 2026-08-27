import { useEffect, useState, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CalendarClock, CheckCircle2, AlertCircle, PawPrint, CalendarDays, Stethoscope } from "lucide-react";
import { api } from "../../api/client";
import { APPOINTMENT_TYPES } from "../../data/appointmentTypes";

interface Pet {
  id: string;
  name: string;
}

interface VetInfo {
  fullName: string;
  clinicName: string | null;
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

// Hero'daki dekoratif nokta kümesi — sabit konumlu, düşük opasiteli daireler
function DotCluster() {
  const dots = [
    [8, 10, 5], [22, 6, 3], [4, 26, 3], [18, 22, 4], [32, 14, 3],
    [12, 38, 3], [28, 34, 5], [40, 28, 3], [6, 48, 4], [36, 46, 3],
  ];
  return (
    <svg className="absolute top-4 left-4 w-24 h-24 opacity-40 pointer-events-none" viewBox="0 0 48 56">
      {dots.map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r / 2.5} fill="white" />
      ))}
    </svg>
  );
}

export function BookAppointmentPage() {
  const { vetId } = useParams<{ vetId: string }>();
  const navigate = useNavigate();

  const [vet, setVet] = useState<VetInfo | null>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
  const [petId, setPetId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [type, setType] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/pets").then(({ data }) => setPets(data.pets));
    api.get(`/vets/${vetId}/availability`).then(({ data }) => setSlots(data.slots));
    api.get(`/vets/${vetId}`).then(({ data }) => setVet(data.vet));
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

  const nowDateStr = new Date().toISOString().slice(0, 10);
  const isToday = date === nowDateStr;
  const nowMinutes = new Date().getUTCHours() * 60 + new Date().getUTCMinutes();

  function isSlotTaken(slotStart: string): boolean {
    const slotEnd = minutesToTime(timeToMinutes(slotStart) + SLOT_MINUTES);
    return bookedSlots.some((b) => b.startTime < slotEnd && b.endTime > slotStart);
  }

  function isSlotPast(slotStart: string): boolean {
    return isToday && timeToMinutes(slotStart) <= nowMinutes;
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
        type,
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
      {/* Hero: veteriner bilgisi + hayvan/tarih seçimi */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 to-purple-500 text-white p-8 mb-6">
        <DotCluster />
        <p className="text-xs font-semibold tracking-widest text-violet-200 uppercase mb-2">Randevu Al</p>
        <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-1">
          {vet ? `${vet.fullName} ile` : "Veterinerinle"}
          <br />
          Ziyaret Planla
        </h1>
        {vet?.clinicName && (
          <p className="flex items-center gap-1.5 text-sm text-violet-100 mb-6">
            <Stethoscope className="w-3.5 h-3.5" />
            {vet.clinicName}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10 mt-6">
          <div>
            <label className="block text-xs font-medium text-violet-100 mb-1.5">Hayvan</label>
            <div className="relative">
              <PawPrint className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                required
                value={petId}
                onChange={(e) => setPetId(e.target.value)}
                className="w-full bg-white text-gray-800 rounded-xl pl-9 pr-3 py-2.5 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-white/70"
              >
                <option value="">Seçiniz</option>
                {pets.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-violet-100 mb-1.5">Tarih</label>
            <div className="relative">
              <CalendarDays className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                required
                min={nowDateStr}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-white text-gray-800 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-white/70"
              />
            </div>
          </div>
        </div>

        {date && (
          <div
            className={`flex items-center gap-1.5 text-xs mt-4 px-3 py-2 rounded-lg relative z-10 ${
              isBlockedByException || !matchingWindow ? "bg-red-500/20 text-red-50" : "bg-white/15 text-white"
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
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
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

        {matchingWindow && !isBlockedByException && (
          <>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Saat</label>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {timeSlots.map((slot) => {
                const taken = isSlotTaken(slot);
                const past = isSlotPast(slot);
                const disabled = taken || past;
                const selected = startTime === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={disabled}
                    title={past ? "Bu saat geçti" : taken ? "Bu saat dolu" : undefined}
                    onClick={() => setStartTime(slot)}
                    className={`text-sm py-2 rounded-lg border font-medium transition ${
                      taken
                        ? "bg-red-50 border-red-100 text-red-400 cursor-not-allowed line-through"
                        : past
                          ? "bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed line-through"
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
            <div className="flex items-center gap-3 text-xs text-gray-400 mb-5">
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

        <label className="block text-sm font-medium text-gray-600 mb-1.5">Randevu Türü</label>
        <div className="grid grid-cols-2 gap-2 mb-5">
          {APPOINTMENT_TYPES.map((t) => {
            const Icon = t.icon;
            const selected = type === t.value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => setType(t.value)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition text-left ${
                  selected
                    ? "border-violet-500 bg-violet-50 text-violet-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {t.label}
              </button>
            );
          })}
        </div>

        <label className="block text-sm font-medium text-gray-600 mb-1.5">Randevu Sebebi</label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Eklemek istediğin detaylar (opsiyonel)"
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-6 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          rows={3}
        />

        <button
          type="submit"
          disabled={submitting || !startTime || !type}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition shadow-sm shadow-emerald-200"
        >
          {submitting ? "Gönderiliyor..." : "Randevuyu Onayla"}
        </button>
      </form>
    </div>
  );
}
