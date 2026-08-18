import { useEffect, useState, type FormEvent } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../../api/client";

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
  reason: string | null;
  pet: { id: string; name: string; species: string };
  owner: { fullName: string };
  medicalRecord: MedicalRecord | null;
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Bekliyor",
  confirmed: "Onaylandı",
  completed: "Tamamlandı",
  cancelled: "İptal Edildi",
  no_show: "Gelmedi",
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

  if (!appointment) return <p className="text-gray-500">Yükleniyor...</p>;

  return (
    <div className="max-w-lg mx-auto">
      <Link to="/vet/calendar" className="text-sm text-blue-600 hover:underline mb-4 inline-block">
        ← Takvime dön
      </Link>
      <h1 className="text-2xl font-semibold text-gray-800 mb-2">
        {appointment.pet.name} — {appointment.owner.fullName}
      </h1>
      <p className="text-gray-500 mb-6">
        {new Date(appointment.date).toLocaleDateString("tr-TR")} · {appointment.startTime}–{appointment.endTime}
        {appointment.reason ? ` · ${appointment.reason}` : ""}
      </p>

      {error && (
        <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">{error}</div>
      )}

      <div className="bg-white p-6 rounded-xl shadow mb-6">
        <p className="text-sm text-gray-500 mb-3">
          Durum: <span className="font-medium text-gray-800">{STATUS_LABELS[appointment.status]}</span>
        </p>

        {(appointment.status === "pending" || appointment.status === "confirmed") && (
          <div className="flex gap-2 flex-wrap">
            {appointment.status === "pending" && (
              <button
                onClick={() => updateStatus("confirmed")}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded"
              >
                Onayla
              </button>
            )}
            <button
              onClick={() => updateStatus("completed")}
              className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded"
            >
              Tamamlandı Olarak İşaretle
            </button>
            <button
              onClick={() => updateStatus("no_show")}
              className="bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium px-4 py-2 rounded"
            >
              Gelmedi
            </button>
            <button
              onClick={() => updateStatus("cancelled")}
              className="bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded"
            >
              İptal Et
            </button>
          </div>
        )}
      </div>

      {appointment.status === "completed" && (
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="font-medium text-gray-800 mb-4">Muayene Kaydı</h2>

          {appointment.medicalRecord ? (
            <div className="text-sm text-gray-700 space-y-1">
              <p>
                <span className="text-gray-500">Teşhis:</span> {appointment.medicalRecord.diagnosis}
              </p>
              {appointment.medicalRecord.treatment && (
                <p>
                  <span className="text-gray-500">Tedavi:</span> {appointment.medicalRecord.treatment}
                </p>
              )}
              {appointment.medicalRecord.prescription && (
                <p>
                  <span className="text-gray-500">Reçete:</span> {appointment.medicalRecord.prescription}
                </p>
              )}
              {appointment.medicalRecord.followUpDate && (
                <p>
                  <span className="text-gray-500">Kontrol Tarihi:</span>{" "}
                  {new Date(appointment.medicalRecord.followUpDate).toLocaleDateString("tr-TR")}
                </p>
              )}
              <p className="text-xs text-gray-400 mt-2">Bu kayıt artık değiştirilemez.</p>
            </div>
          ) : (
            <form onSubmit={handleRecordSubmit}>
              <label className="block text-sm text-gray-600 mb-1">Teşhis</label>
              <input
                required
                value={record.diagnosis}
                onChange={(e) => setRecord({ ...record, diagnosis: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
              />
              <label className="block text-sm text-gray-600 mb-1">Tedavi</label>
              <input
                value={record.treatment}
                onChange={(e) => setRecord({ ...record, treatment: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
              />
              <label className="block text-sm text-gray-600 mb-1">Reçete</label>
              <input
                value={record.prescription}
                onChange={(e) => setRecord({ ...record, prescription: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
              />
              <label className="block text-sm text-gray-600 mb-1">Sonraki Kontrol Tarihi</label>
              <input
                type="date"
                value={record.followUpDate}
                onChange={(e) => setRecord({ ...record, followUpDate: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 mb-6"
              />
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded"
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
