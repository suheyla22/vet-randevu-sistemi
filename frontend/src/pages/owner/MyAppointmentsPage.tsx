import { useEffect, useState } from "react";
import { api } from "../../api/client";

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  reason: string | null;
  pet: { name: string };
  vet: { fullName: string };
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

  const now = new Date();
  const upcoming = appointments.filter((a) => new Date(a.date) >= new Date(now.toDateString()));
  const past = appointments.filter((a) => new Date(a.date) < new Date(now.toDateString()));

  function renderAppointment(a: Appointment) {
    const canCancel = a.status === "pending" || a.status === "confirmed";
    return (
      <div key={a.id} className="bg-white p-4 rounded-xl shadow flex items-center justify-between">
        <div>
          <p className="font-medium text-gray-800">
            {a.pet.name} — Dr. {a.vet.fullName}
          </p>
          <p className="text-sm text-gray-500">
            {new Date(a.date).toLocaleDateString("tr-TR")} · {a.startTime}–{a.endTime}
            {a.reason ? ` · ${a.reason}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[a.status]}`}>
            {STATUS_LABELS[a.status]}
          </span>
          {canCancel && (
            <button onClick={() => handleCancel(a.id)} className="text-sm text-red-600 hover:underline">
              İptal Et
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Randevularım</h1>

      {error && (
        <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500">Yükleniyor...</p>
      ) : (
        <>
          <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">Gelecek</h2>
          <div className="grid gap-3 mb-8">
            {upcoming.length === 0 ? (
              <p className="text-gray-400 text-sm">Gelecek randevu yok.</p>
            ) : (
              upcoming.map(renderAppointment)
            )}
          </div>

          <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">Geçmiş</h2>
          <div className="grid gap-3">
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
