import { useEffect, useState } from "react";
import { ShieldCheck, BadgeCheck, Mail, Phone, Check, X } from "lucide-react";
import { api } from "../../api/client";
import { SkeletonList } from "../../components/Skeleton";

interface PendingVet {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  createdAt: string;
  vetProfile: { licenseNumber: string | null } | null;
}

export function PendingVetsPage() {
  const [vets, setVets] = useState<PendingVet[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await api.get("/admin/vets/pending");
    setVets(data.vets);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function approve(id: string) {
    await api.put(`/admin/vets/${id}/approve`);
    await load();
  }

  async function reject(id: string) {
    await api.delete(`/admin/vets/${id}`);
    await load();
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">Onay Bekleyen Veterinerler</h1>
        <p className="text-sm text-gray-400 mt-0.5">Yeni veteriner kayıtlarını incele ve onayla</p>
      </div>

      {loading ? (
        <SkeletonList count={2} height={140} />
      ) : vets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-emerald-200 py-16 flex flex-col items-center">
          <ShieldCheck className="w-6 h-6 text-emerald-400 mb-3" />
          <p className="text-gray-500 text-sm">Onay bekleyen kayıt yok.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {vets.map((vet) => (
            <div key={vet.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="font-medium text-gray-800">{vet.fullName}</p>
                <span className="text-xs text-gray-400">
                  {new Date(vet.createdAt).toLocaleDateString("tr-TR")}
                </span>
              </div>
              <div className="text-sm text-gray-500 space-y-1 mb-4">
                <p className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  {vet.email}
                </p>
                {vet.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    {vet.phone}
                  </p>
                )}
                <p className="flex items-center gap-1.5">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  Lisans No: {vet.vetProfile?.licenseNumber ?? "belirtilmemiş"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => approve(vet.id)}
                  className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
                >
                  <Check className="w-3.5 h-3.5" />
                  Onayla
                </button>
                <button
                  onClick={() => reject(vet.id)}
                  className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium px-4 py-2 rounded-lg transition"
                >
                  <X className="w-3.5 h-3.5" />
                  Reddet
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
