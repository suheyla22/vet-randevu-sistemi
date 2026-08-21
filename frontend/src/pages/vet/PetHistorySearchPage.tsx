import { useState } from "react";
import { Search, PawPrint, Stethoscope, FileSearch, CheckCircle2, Circle } from "lucide-react";
import { api } from "../../api/client";
import { APPOINTMENT_TYPES } from "../../data/appointmentTypes";

interface Pet {
  id: string;
  name: string;
  species: string;
  owner: { fullName: string };
}

interface MedicalRecord {
  id: string;
  diagnosis: string;
  treatment: string | null;
  prescription: string | null;
  followUpDate: string | null;
  createdAt: string;
  vet: { fullName: string };
}

interface CareAppointment {
  id: string;
  type: string;
  date: string;
}

export function PetHistorySearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Pet[]>([]);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [careHistory, setCareHistory] = useState<CareAppointment[]>([]);

  async function handleSearch(q: string) {
    setQuery(q);
    setSelectedPet(null);
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const { data } = await api.get(`/pets/search?q=${encodeURIComponent(q)}`);
    setResults(data.pets);
  }

  async function selectPet(pet: Pet) {
    setSelectedPet(pet);
    setResults([]);
    setQuery(pet.name);
    const [historyRes, careRes] = await Promise.all([
      api.get(`/pets/${pet.id}/medical-history`),
      api.get(`/pets/${pet.id}/care-history`),
    ]);
    setRecords(historyRes.data.records);
    setCareHistory(careRes.data.appointments);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">Hayvan Geçmişi Arama</h1>
        <p className="text-sm text-gray-400 mt-0.5">İsimle ara, muayene geçmişini görüntüle</p>
      </div>

      <div className="relative mb-6">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Hayvan adına göre ara..."
          className="w-full border border-gray-200 rounded-lg pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
        {results.length > 0 && (
          <div className="absolute z-10 bg-white border border-gray-100 rounded-xl shadow-lg mt-1.5 w-full overflow-hidden">
            {results.map((pet) => (
              <button
                key={pet.id}
                onClick={() => selectPet(pet)}
                className="flex items-center gap-3 w-full text-left px-4 py-3 hover:bg-emerald-50 text-sm transition"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                  <PawPrint className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <span className="font-medium text-gray-800">{pet.name}</span>
                  <span className="text-gray-400"> · {pet.species} · Sahip: {pet.owner.fullName}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedPet && (
        <div>
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 mb-6">
            <h2 className="flex items-center gap-2 font-medium text-gray-800 mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {selectedPet.name} — Geçmiş Kontrol Listesi
            </h2>
            <p className="text-xs text-gray-400 mb-4">
              Bu klinikte tamamlanmış randevulara göre — daha önce hangi bakım kategorileri uygulandı
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {APPOINTMENT_TYPES.map((t) => {
                const matches = careHistory.filter((h) => h.type === t.value);
                const done = matches.length > 0;
                const lastDate = done
                  ? matches.reduce((latest, h) => (h.date > latest ? h.date : latest), matches[0].date)
                  : null;
                return (
                  <div
                    key={t.value}
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm ${
                      done ? "border-emerald-100 bg-emerald-50/50" : "border-gray-100 bg-gray-50/40"
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-gray-300 shrink-0" />
                    )}
                    <t.icon className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <div className="min-w-0">
                      <p className={done ? "text-gray-800" : "text-gray-400"}>{t.label}</p>
                      {done && lastDate && (
                        <p className="text-xs text-gray-400">
                          Son: {new Date(lastDate).toLocaleDateString("tr-TR")}
                          {matches.length > 1 ? ` · ${matches.length} kez` : ""}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <h2 className="flex items-center gap-2 font-medium text-gray-800 mb-4">
            <FileSearch className="w-4 h-4 text-emerald-600" />
            {selectedPet.name} — Muayene Geçmişi
          </h2>
          {records.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-emerald-200 py-12 flex flex-col items-center">
              <p className="text-gray-400 text-sm">Kayıt bulunamadı (ya da bu klinikten değil).</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {records.map((r) => (
                <div key={r.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm text-sm">
                  <p className="flex items-center gap-1.5 text-gray-400 mb-2">
                    <Stethoscope className="w-3.5 h-3.5" />
                    {new Date(r.createdAt).toLocaleDateString("tr-TR")} · Dr. {r.vet.fullName}
                  </p>
                  <p>
                    <span className="text-gray-400">Teşhis:</span> {r.diagnosis}
                  </p>
                  {r.treatment && (
                    <p>
                      <span className="text-gray-400">Tedavi:</span> {r.treatment}
                    </p>
                  )}
                  {r.prescription && (
                    <p>
                      <span className="text-gray-400">Reçete:</span> {r.prescription}
                    </p>
                  )}
                  {r.followUpDate && (
                    <p>
                      <span className="text-gray-400">Kontrol:</span>{" "}
                      {new Date(r.followUpDate).toLocaleDateString("tr-TR")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
