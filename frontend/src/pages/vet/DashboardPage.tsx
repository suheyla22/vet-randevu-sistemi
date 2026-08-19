import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Hourglass, Clock3, ArrowRight, Clock, BarChart3 } from "lucide-react";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { APPOINTMENT_TYPES, APPOINTMENT_TYPE_LABELS } from "../../data/appointmentTypes";

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  pet: { name: string };
  owner: { fullName: string };
}

interface SummaryTypeRow {
  type: string;
  count: number;
  averageDurationMinutes: number;
}

interface Summary {
  period: "today" | "week";
  totalCount: number;
  types: SummaryTypeRow[];
}

export function DashboardPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const [period, setPeriod] = useState<"today" | "week">("today");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);

  useEffect(() => {
    api.get("/appointments").then(({ data }) => {
      setAppointments(data.appointments);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    setSummaryLoading(true);
    api.get("/appointments/summary", { params: { period } }).then(({ data }) => {
      setSummary(data);
      setSummaryLoading(false);
    });
  }, [period]);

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

      <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="flex items-center gap-2 font-medium text-gray-800">
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            İşlem Özeti
          </h2>
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setPeriod("today")}
              className={`text-xs font-medium px-3 py-1.5 rounded-md transition ${
                period === "today" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500"
              }`}
            >
              Bugün
            </button>
            <button
              onClick={() => setPeriod("week")}
              className={`text-xs font-medium px-3 py-1.5 rounded-md transition ${
                period === "week" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500"
              }`}
            >
              Bu Hafta
            </button>
          </div>
        </div>

        {summaryLoading ? (
          <div className="space-y-2">
            {[1, 2].map((i) => (
              <div key={i} className="h-10 rounded-lg bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : !summary || summary.types.length === 0 ? (
          <p className="text-sm text-gray-400">
            {period === "today" ? "Bugün için" : "Bu hafta için"} kayıtlı işlem yok.
          </p>
        ) : (
          <div className="space-y-2">
            {summary.types.map((row) => {
              const typeInfo = APPOINTMENT_TYPES.find((t) => t.value === row.type);
              const Icon = typeInfo?.icon ?? BarChart3;
              return (
                <div
                  key={row.type}
                  className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-gray-50"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-gray-500 shrink-0" />
                    <span className="text-sm font-medium text-gray-800">
                      {APPOINTMENT_TYPE_LABELS[row.type] ?? row.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-500 shrink-0">
                    <span>{row.count} kez</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      ort. {row.averageDurationMinutes} dk
                    </span>
                  </div>
                </div>
              );
            })}
            <div className="flex items-center justify-between px-4 pt-2 text-xs text-gray-400 border-t border-gray-100 mt-2">
              <span>Toplam</span>
              <span>{summary.totalCount} işlem</span>
            </div>
          </div>
        )}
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
