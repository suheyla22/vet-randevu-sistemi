import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  AlertCircle,
  Hourglass,
  CheckCircle2,
  BadgeCheck,
  Ban,
  UserX,
  Info,
} from "lucide-react";
import { api } from "../../api/client";
import { SkeletonList } from "../../components/Skeleton";
import { APPOINTMENT_TYPE_LABELS } from "../../data/appointmentTypes";

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  type: string;
  reason: string | null;
  pet: { name: string };
  vet: { fullName: string };
}

const STATUS_META: Record<string, { label: string; className: string; icon: typeof Hourglass }> = {
  pending: { label: "Bekliyor", className: "bg-amber-100 text-amber-800", icon: Hourglass },
  confirmed: { label: "Onaylandı", className: "bg-blue-100 text-blue-800", icon: BadgeCheck },
  completed: { label: "Tamamlandı", className: "bg-emerald-100 text-emerald-800", icon: CheckCircle2 },
  cancelled: { label: "İptal Edildi", className: "bg-gray-100 text-gray-500", icon: Ban },
  no_show: { label: "Gelmedi", className: "bg-red-100 text-red-800", icon: UserX },
};

export function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data } = await api.get("/appointments");
    setAppointments(data.appointments);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCancel(id: string) {
    setError(null);
    try {
      await api.put(`/appointments/${id}/cancel`);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error ?? "İptal edilemedi");
    }
  }

  // Randevu saatini backend'deki iptal kontrolüyle aynı şekilde (UTC saat) hesaplar,
  // sadece tarihe değil gerçek saate göre gelecek/geçmiş ayrımı yapabilmek için
  function getAppointmentDateTime(a: Appointment): Date {
    const [hh, mm] = a.startTime.split(":").map(Number);
    const dt = new Date(a.date);
    dt.setUTCHours(hh, mm, 0, 0);
    return dt;
  }

  const now = new Date();
  const upcoming = appointments.filter((a) => getAppointmentDateTime(a) >= now);
  const past = appointments.filter((a) => getAppointmentDateTime(a) < now);

  function renderAppointment(a: Appointment) {
    const appointmentTime = getAppointmentDateTime(a);
    const isActiveStatus = a.status === "pending" || a.status === "confirmed";
    const isPastDue = appointmentTime < now;
    const hoursUntil = (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    const tooLateToCancel = isActiveStatus && !isPastDue && hoursUntil < 2;
    const canCancel = isActiveStatus && !isPastDue && !tooLateToCancel;
    const meta = STATUS_META[a.status];
    const StatusIcon = meta.icon;
    return (
      <div key={a.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-800">
              {a.pet.name} — Dr. {a.vet.fullName}
            </p>
            <p className="text-sm text-gray-400 flex items-center gap-1.5 mt-0.5">
              <CalendarDays className="w-3.5 h-3.5" />
              {new Date(a.date).toLocaleDateString("tr-TR")}
              <Clock className="w-3.5 h-3.5 ml-1" />
              {a.startTime}–{a.endTime}
              {` · ${APPOINTMENT_TYPE_LABELS[a.type] ?? a.type}`}
              {a.reason ? ` · ${a.reason}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${meta.className}`}>
              <StatusIcon className="w-3 h-3" />
              {meta.label}
            </span>
            {canCancel && (
              <button onClick={() => handleCancel(a.id)} className="text-sm text-red-600 hover:underline font-medium">
                İptal Et
              </button>
            )}
          </div>
        </div>

        {isActiveStatus && isPastDue && (
          <p className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mt-3">
            <Info className="w-3.5 h-3.5 shrink-0" />
            Randevu saati geçti ama veteriner henüz durumu güncellemedi. Randevunun gerçekleşip gerçekleşmediğini
            öğrenmek için kliniği arayabilirsin.
          </p>
        )}
        {tooLateToCancel && (
          <p className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mt-3">
            <Info className="w-3.5 h-3.5 shrink-0" />
            Randevuya 2 saatten az kaldığı için artık iptal edilemez.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">Randevularım</h1>
        <p className="text-sm text-gray-400 mt-0.5">Geçmiş ve gelecek randevularını görüntüle</p>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <SkeletonList count={4} />
      ) : (
        <>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Gelecek</h2>
          <div className="grid gap-2 mb-8">
            {upcoming.length === 0 ? (
              <p className="text-gray-400 text-sm">Gelecek randevu yok.</p>
            ) : (
              upcoming.map(renderAppointment)
            )}
          </div>

          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Geçmiş</h2>
          <div className="grid gap-2">
            {past.length === 0 ? (
              <p className="text-gray-400 text-sm">Geçmiş randevu yok.</p>
            ) : (
              past.map(renderAppointment)
            )}
          </div>
        </>
      )}
    </div>
  );
}
