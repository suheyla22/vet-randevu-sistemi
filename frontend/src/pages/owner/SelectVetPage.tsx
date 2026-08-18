import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";

interface Vet {
  id: string;
  fullName: string;
  email: string;
  vetProfile: { specialty: string | null; clinicName: string | null; bio: string | null } | null;
}

export function SelectVetPage() {
  const [vets, setVets] = useState<Vet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/vets").then(({ data }) => {
      setVets(data.vets);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Veteriner Seç</h1>

      {loading ? (
        <p className="text-gray-500">Yükleniyor...</p>
      ) : vets.length === 0 ? (
        <p className="text-gray-500">Kayıtlı veteriner bulunamadı.</p>
      ) : (
        <div className="grid gap-4">
          {vets.map((vet) => (
            <div key={vet.id} className="bg-white p-4 rounded-xl shadow flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">{vet.fullName}</p>
                <p className="text-sm text-gray-500">
                  {vet.vetProfile?.clinicName ?? "Klinik bilgisi yok"}
                  {vet.vetProfile?.specialty ? ` · ${vet.vetProfile.specialty}` : ""}
                </p>
              </div>
              <Link
                to={`/vets/${vet.id}/book`}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded"
              >
                Randevu Al
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
