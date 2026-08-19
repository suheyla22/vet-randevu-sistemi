import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PawPrint, CalendarDays, Plus, Stethoscope, ArrowRight, Clock } from "lucide-react";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";

interface Pet {
  id: string;
  name: string;
}

interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  pet: { name: string };
  vet: { fullName: string };
}

export function DashboardPage() {
  const { user } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/pets"), api.get("/appointments")]).then(([petsRes, apptRes]) => {
      setPets(petsRes.data.pets);
      setAppointments(apptRes.data.appointments);
      setLoading(false);
    });
  }, []);

  const now = new Date();
  const upcoming = appointments
    .filter((a) => new Date(a.date) >= new Date(now.toDateString()) && a.status !== "cancelled")
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">Merhaba, {user?.fullName?.split(" ")[0]} 👋</h1>
        <p className="text-sm text-gray-400 mt-0.5">İşte hesabına genel bir bakış</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <PawPrint className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-800">{loading ? "–" : pets.length}</p>
              <p className="text-xs text-gray-400">Hayvanım</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <CalendarDays className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-800">{loading ? "–" : upcoming.length}</p>
              <p className="text-xs text-gray-400">Yaklaşan Randevu</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mb-6">
        <Link
          to="/vets"
          className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium py-3 rounded-xl shadow-sm shadow-emerald-200 transition"
        >
          <Stethoscope className="w-4 h-4" />
          Randevu Al
        </Link>
        <Link
          to="/pets"
          className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 text-sm font-medium py-3 rounded-xl transition"
        >
          <Plus className="w-4 h-4" />
          Hayvan Ekle
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-gray-800">Yaklaşan Randevular</h2>
          <Link to="/appointments" className="text-xs text-emerald-600 hover:underline flex items-center gap-1">
            Tümünü gör <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 rounded-lg bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : upcoming.length === 0 ? (
          <p className="text-sm text-gray-400">Yaklaşan randevun yok.</p>
        ) : (
          <div className="space-y-2">
            {upcoming.slice(0, 3).map((a) => (
              <div key={a.id} className="flex items-center justify-between px-4 py-3 rounded-lg bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {a.pet.name} — Dr. {a.vet.fullName}
                  </p>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                    <CalendarDays className="w-3 h-3" />
                    {new Date(a.date).toLocaleDateString("tr-TR")}
                    <Clock className="w-3 h-3 ml-1" />
                    {a.startTime}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
