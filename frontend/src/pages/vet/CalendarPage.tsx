import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  reason: string | null;
  pet: { name: string };
  owner: { fullName: string };
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Bekliyor",
  confirmed: "Onaylandı",
  completed: "Tamamlandı",
  cancelled: "İptal Edildi",
  no_show: "Gelmedi",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-600",
  no_show: "bg-red-100 text-red-800",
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
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Takvim</h1>

      {loading ? (
        <p className="text-gray-500">Yükleniyor...</p>
      ) : sortedDates.length === 0 ? (
        <p className="text-gray-500">Henüz randevu yok.</p>
      ) : (
        sortedDates.map((date) => (
          <div key={date} className="mb-6">
            <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">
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
                .map((a) => (
                  <Link
                    key={a.id}
                    to={`/vet/appointments/${a.id}`}
                    className="bg-white p-4 rounded-xl shadow flex items-center justify-between hover:shadow-md transition"
                  >
                    <div>
                      <p className="font-medium text-gray-800">
                        {a.startTime}–{a.endTime} · {a.pet.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        Sahip: {a.owner.fullName}
                        {a.reason ? ` · ${a.reason}` : ""}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[a.status]}`}>
                      {STATUS_LABELS[a.status]}
                    </span>
                  </Link>
                ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
