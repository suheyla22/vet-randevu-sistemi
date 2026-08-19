import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Hourglass, Clock3, ArrowRight, Clock } from "lucide-react";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  pet: { name: string };
  owner: { fullName: string };
}

export function DashboardPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/appointments").then(({ data }) => {
      setAppointments(data.appointments);
      setLoading(false);
    });
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);
  const today = appointments
    .filter((a) => a.date.slice(0, 10) === todayStr && a.status !== "cancelled")
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const pendingCount = appointments.filter((a) => a.status === "pending").length;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">Merhaba, Dr. {user?.fullName?.split(" ")[0]} 👋</h1>
        <p className="text-sm text-gray-400 mt-0.5">Bugüne genel bir bakış</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <CalendarDays className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-800">{loading ? "–" : today.length}</p>
              <p className="text-xs text-gray-400">Bugünkü Randevu</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-amber-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
              <Hourglass className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-800">{loading ? "–" : pendingCount}</p>
              <p className="text-xs text-gray-400">Onay Bekleyen</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mb-6">
        <Link
          to="/vet/calendar"
          className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium py-3 rounded-xl shadow-sm shadow-emerald-200 transition"
        >
          <CalendarDays className="w-4 h-4" />
          Takvimi Gör
        </Link>
        <Link
          to="/vet/availability"
          className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 text-sm font-medium py-3 rounded-xl transition"
        >
          <Clock3 className="w-4 h-4" />
          Müsaitlik Ayarları
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-gray-800">Bugünkü Randevular</h2>
          <Link to="/vet/calendar" className="text-xs text-emerald-600 hover:underline flex items-center gap-1">
            Takvime git <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 rounded-lg bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : today.length === 0 ? (
          <p className="text-sm text-gray-400">Bugün için randevun yok.</p>
        ) : (
          <div className="space-y-2">
            {today.map((a) => (
              <Link
                key={a.id}
                to={`/vet/appointments/${a.id}`}
                className="flex items-center justify-between px-4 py-3 rounded-lg bg-gray-50 hover:bg-emerald-50 transition"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {a.pet.name} — {a.owner.fullName}
                  </p>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />
                    {a.startTime}–{a.endTime}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
