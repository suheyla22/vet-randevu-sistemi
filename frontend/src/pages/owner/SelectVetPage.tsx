import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Stethoscope, Building2, ArrowRight } from "lucide-react";
import { api } from "../../api/client";
import { SkeletonList } from "../../components/Skeleton";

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
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">Veteriner Seç</h1>
        <p className="text-sm text-gray-400 mt-0.5">Randevu almak için bir veteriner seç</p>
      </div>

      {loading ? (
        <SkeletonList count={3} height={80} />
      ) : vets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-emerald-200 py-16 flex flex-col items-center">
          <Stethoscope className="w-6 h-6 text-emerald-400 mb-3" />
          <p className="text-gray-500 text-sm">Kayıtlı veteriner bulunamadı.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {vets.map((vet) => (
            <div
              key={vet.id}
              className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-emerald-200 transition"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                  <Stethoscope className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <Link to={`/vets/${vet.id}`} className="font-medium text-gray-800 hover:text-emerald-700 hover:underline">
                    {vet.fullName}
                  </Link>
                  <p className="text-sm text-gray-400 flex items-center gap-1.5 mt-0.5">
                    <Building2 className="w-3.5 h-3.5" />
                    {vet.vetProfile?.clinicName ?? "Klinik bilgisi yok"}
                    {vet.vetProfile?.specialty ? ` · ${vet.vetProfile.specialty}` : ""}
                  </p>
                </div>
              </div>
              <Link
                to={`/vets/${vet.id}/book`}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-sm shadow-emerald-200 transition"
              >
                Randevu Al
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
