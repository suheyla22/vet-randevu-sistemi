import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Hourglass, CheckCircle2, BadgeCheck, Ban, UserX } from "lucide-react";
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
  owner: { fullName: string };
}

const STATUS_META: Record<string, { label: string; className: string; icon: typeof Hourglass }> = {
  pending: { label: "Bekliyor", className: "bg-amber-100 text-amber-800", icon: Hourglass },
  confirmed: { label: "Onaylandı", className: "bg-blue-100 text-blue-800", icon: BadgeCheck },
  completed: { label: "Tamamlandı", className: "bg-emerald-100 text-emerald-800", icon: CheckCircle2 },
  cancelled: { label: "İptal Edildi", className: "bg-gray-100 text-gray-500", icon: Ban },
  no_show: { label: "Gelmedi", className: "bg-red-100 text-red-800", icon: UserX },
};

export function CalendarPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/appointments").then(({ data }) => {
      setAppointments(data.appointments);
      setLoading(false);
    });
  }, []);

  const groups = new Map<string, Appointment[]>();
  for (const a of appointments) {
    const key = a.date.slice(0, 10);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(a);
  }
  const sortedDates = [...groups.keys()].sort();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">Takvim</h1>
        <p className="text-sm text-gray-400 mt-0.5">Randevularını tarihe göre görüntüle</p>
      </div>

      {loading ? (
        <SkeletonList count={4} />
      ) : sortedDates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-emerald-200 py-16 flex flex-col items-center">
          <CalendarDays className="w-6 h-6 text-emerald-400 mb-3" />
          <p className="text-gray-500 text-sm">Henüz randevu yok.</p>
        </div>
      ) : (
        sortedDates.map((date) => (
          <div key={date} className="mb-6">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              {new Date(date).toLocaleDateString("tr-TR", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </h2>
            <div className="grid gap-2">
              {groups
                .get(date)!
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map((a) => {
                  const meta = STATUS_META[a.status];
                  const StatusIcon = meta.icon;
                  return (
                    <Link
                      key={a.id}
                      to={`/vet/appointments/${a.id}`}
                      className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-emerald-200 transition"
                    >
                      <div>
                        <p className="font-medium text-gray-800">
                          {a.startTime}–{a.endTime} · {a.pet.name}
                        </p>
                        <p className="text-sm text-gray-400 mt-0.5">
                          Sahip: {a.owner.fullName} · {APPOINTMENT_TYPE_LABELS[a.type] ?? a.type}
                          {a.reason ? ` · ${a.reason}` : ""}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${meta.className}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {meta.label}
                      </span>
                    </Link>
                  );
                })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
