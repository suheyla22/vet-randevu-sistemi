import { useState } from "react";
import { api } from "../../api/client";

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

export function PetHistorySearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Pet[]>([]);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);

  async function handleSearch(q: string) {
    setQuery(q);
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
    const { data } = await api.get(`/pets/${pet.id}/medical-history`);
    setRecords(data.records);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Hayvan Geçmişi Arama</h1>

      <div className="relative mb-6">
        <input
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Hayvan adına göre ara..."
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
        {results.length > 0 && (
          <div className="absolute z-10 bg-white border border-gray-200 rounded-lg shadow mt-1 w-full">
            {results.map((pet) => (
              <button
                key={pet.id}
                onClick={() => selectPet(pet)}
                className="block w-full text-left px-4 py-2 hover:bg-gray-50 text-sm"
              >
                <span className="font-medium">{pet.name}</span>
                <span className="text-gray-500"> · {pet.species} · Sahip: {pet.owner.fullName}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedPet && (
        <div>
          <h2 className="font-medium text-gray-800 mb-4">{selectedPet.name} — Muayene Geçmişi</h2>
          {records.length === 0 ? (
            <p className="text-gray-400 text-sm">Kayıt bulunamadı (ya da bu klinikten değil).</p>
          ) : (
            <div className="grid gap-3">
              {records.map((r) => (
                <div key={r.id} className="bg-white p-4 rounded-xl shadow text-sm">
                  <p className="text-gray-400 mb-1">
                    {new Date(r.createdAt).toLocaleDateString("tr-TR")} · Dr. {r.vet.fullName}
                  </p>
                  <p>
                    <span className="text-gray-500">Teşhis:</span> {r.diagnosis}
                  </p>
                  {r.treatment && (
                    <p>
                      <span className="text-gray-500">Tedavi:</span> {r.treatment}
                    </p>
                  )}
                  {r.prescription && (
                    <p>
                      <span className="text-gray-500">Reçete:</span> {r.prescription}
                    </p>
                  )}
                  {r.followUpDate && (
                    <p>
                      <span className="text-gray-500">Kontrol:</span>{" "}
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
