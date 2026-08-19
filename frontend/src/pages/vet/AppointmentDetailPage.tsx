import { useEffect, useState, type FormEvent } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  AlertCircle,
  CalendarDays,
  Clock,
  Stethoscope,
  FileText,
  Lock,
  CheckCircle2,
  Hourglass,
  BadgeCheck,
  Ban,
  UserX,
} from "lucide-react";
import { api } from "../../api/client";
import { SkeletonBlock } from "../../components/Skeleton";
import { APPOINTMENT_TYPE_LABELS } from "../../data/appointmentTypes";

interface MedicalRecord {
  id: string;
  diagnosis: string;
  treatment: string | null;
  prescription: string | null;
  followUpDate: string | null;
}

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  type: string;
  reason: string | null;
  pet: { id: string; name: string; species: string };
  owner: { fullName: string };
  medicalRecord: MedicalRecord | null;
}

const STATUS_META: Record<string, { label: string; className: string; icon: typeof Hourglass }> = {
  pending: { label: "Bekliyor", className: "bg-amber-100 text-amber-800", icon: Hourglass },
  confirmed: { label: "Onaylandı", className: "bg-blue-100 text-blue-800", icon: BadgeCheck },
  completed: { label: "Tamamlandı", className: "bg-emerald-100 text-emerald-800", icon: CheckCircle2 },
  cancelled: { label: "İptal Edildi", className: "bg-gray-100 text-gray-500", icon: Ban },
  no_show: { label: "Gelmedi", className: "bg-red-100 text-red-800", icon: UserX },
};

export function AppointmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState({ diagnosis: "", treatment: "", prescription: "", followUpDate: "" });

  async function load() {
    const { data } = await api.get(`/appointments/${id}`);
    setAppointment(data.appointment);
  }

  useEffect(() => {
    load();
  }, [id]);

  async function updateStatus(status: string) {
    setError(null);
    try {
      await api.put(`/appointments/${id}/status`, { status });
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error ?? "Güncellenemedi");
    }
  }

  async function handleRecordSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post(`/appointments/${id}/medical-record`, {
        diagnosis: record.diagnosis,
        treatment: record.treatment || undefined,
        prescription: record.prescription || undefined,
        followUpDate: record.followUpDate || undefined,
      });
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error ?? "Kayıt eklenemedi");
    }
  }

  if (!appointment)
    return (
      <div className="max-w-lg mx-auto space-y-4">
        <SkeletonBlock style={{ height: 60 }} />
        <SkeletonBlock style={{ height: 140 }} />
      </div>
    );

  const meta = STATUS_META[appointment.status];
  const StatusIcon = meta.icon;

  return (
    <div className="max-w-lg mx-auto">
      <Link
        to="/vet/calendar"
        className="inline-flex items-center gap-1.5 text-sm text-emerald-600 hover:underline mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Takvime dön
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">
          {appointment.pet.name} — {appointment.owner.fullName}
        </h1>
        <p className="text-sm text-gray-400 flex items-center gap-1.5 mt-1">
          <CalendarDays className="w-3.5 h-3.5" />
          {new Date(appointment.date).toLocaleDateString("tr-TR")}
          <Clock className="w-3.5 h-3.5 ml-1" />
          {appointment.startTime}–{appointment.endTime}
          {` · ${APPOINTMENT_TYPE_LABELS[appointment.type] ?? appointment.type}`}
          {appointment.reason ? ` · ${appointment.reason}` : ""}
        </p>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100 mb-6">
        <span
          className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium mb-4 ${meta.className}`}
        >
          <StatusIcon className="w-3.5 h-3.5" />
          {meta.label}
        </span>

        {(appointment.status === "pending" || appointment.status === "confirmed") && (
          <div className="flex gap-2 flex-wrap">
            {appointment.status === "pending" && (
              <button
                onClick={() => updateStatus("confirmed")}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
              >
                Onayla
              </button>
            )}
            <button
              onClick={() => updateStatus("completed")}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              Tamamlandı Olarak İşaretle
            </button>
            <button
              onClick={() => updateStatus("no_show")}
              className="bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              Gelmedi
            </button>
            <button
              onClick={() => updateStatus("cancelled")}
              className="bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              İptal Et
            </button>
          </div>
        )}
      </div>

      {appointment.status === "completed" && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100">
          <h2 className="flex items-center gap-2 font-medium text-gray-800 mb-4">
            <Stethoscope className="w-4 h-4 text-emerald-600" />
            Muayene Kaydı
          </h2>

          {appointment.medicalRecord ? (
            <div className="text-sm text-gray-700 space-y-2">
              <p>
                <span className="text-gray-400">Teşhis:</span> {appointment.medicalRecord.diagnosis}
              </p>
              {appointment.medicalRecord.treatment && (
                <p>
                  <span className="text-gray-400">Tedavi:</span> {appointment.medicalRecord.treatment}
                </p>
              )}
              {appointment.medicalRecord.prescription && (
                <p>
                  <span className="text-gray-400">Reçete:</span> {appointment.medicalRecord.prescription}
                </p>
              )}
              {appointment.medicalRecord.followUpDate && (
                <p>
                  <span className="text-gray-400">Kontrol Tarihi:</span>{" "}
                  {new Date(appointment.medicalRecord.followUpDate).toLocaleDateString("tr-TR")}
                </p>
              )}
              <p className="flex items-center gap-1.5 text-xs text-gray-400 mt-3 pt-3 border-t border-gray-100">
                <Lock className="w-3 h-3" />
                Bu kayıt artık değiştirilemez.
              </p>
            </div>
          ) : (
            <form onSubmit={handleRecordSubmit}>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">
                <FileText className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                Teşhis
              </label>
              <input
                required
                value={record.diagnosis}
                onChange={(e) => setRecord({ ...record, diagnosis: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Tedavi</label>
              <input
                value={record.treatment}
                onChange={(e) => setRecord({ ...record, treatment: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Reçete</label>
              <input
                value={record.prescription}
                onChange={(e) => setRecord({ ...record, prescription: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Sonraki Kontrol Tarihi</label>
              <input
                type="date"
                value={record.followUpDate}
                onChange={(e) => setRecord({ ...record, followUpDate: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-6 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-lg transition shadow-sm shadow-emerald-200"
              >
                Kaydet
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
