import { useEffect, useState, type FormEvent } from "react";
import { PawPrint, Plus, Weight, Pencil, X, AlertCircle, Cake } from "lucide-react";
import { api } from "../../api/client";
import { SkeletonList } from "../../components/Skeleton";
import { PET_GUIDES } from "../../data/petCareGuides";
import { formatAge } from "../../utils/petAge";

interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string | null;
  birthDate: string | null;
  weight: number | null;
  notes: string | null;
}

export function MyPetsPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", species: "", breed: "", weight: "", birthDate: "" });
  const [error, setError] = useState<string | null>(null);

  async function loadPets() {
    setLoading(true);
    const { data } = await api.get("/pets");
    setPets(data.pets);
    setLoading(false);
  }

  useEffect(() => {
    loadPets();
  }, []);

  function startAdd() {
    setForm({ name: "", species: "", breed: "", weight: "", birthDate: "" });
    setEditingId(null);
    setShowForm(true);
  }

  function startEdit(pet: Pet) {
    setForm({
      name: pet.name,
      species: pet.species,
      breed: pet.breed ?? "",
      weight: pet.weight?.toString() ?? "",
      birthDate: pet.birthDate ? pet.birthDate.slice(0, 10) : "",
    });
    setEditingId(pet.id);
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const payload = {
      name: form.name,
      species: form.species,
      breed: form.breed || undefined,
      weight: form.weight ? Number(form.weight) : undefined,
      birthDate: form.birthDate || undefined,
    };
    try {
      if (editingId) {
        await api.put(`/pets/${editingId}`, payload);
      } else {
        await api.post("/pets", payload);
      }
      setShowForm(false);
      await loadPets();
    } catch (err: any) {
      setError(err.response?.data?.error ?? "İşlem başarısız");
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Hayvanlarım</h1>
          <p className="text-sm text-gray-400 mt-0.5">Evcil hayvanlarını buradan yönet</p>
        </div>
        <button
          onClick={startAdd}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-sm shadow-emerald-200 transition"
        >
          <Plus className="w-4 h-4" />
          Hayvan Ekle
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-emerald-100 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-medium text-gray-800">{editingId ? "Hayvanı Düzenle" : "Yeni Hayvan"}</h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </div>
          {error && (
            <div className="mb-4 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {error}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Ad</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Tür</label>
              <select
                required
                value={form.species}
                onChange={(e) => setForm({ ...form, species: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white"
              >
                <option value="" disabled>
                  Seç...
                </option>
                {PET_GUIDES.map((g) => (
                  <option key={g.id} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Cins</label>
              <input
                value={form.breed}
                onChange={(e) => setForm({ ...form, breed: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Ağırlık (kg)</label>
              <input
                type="number"
                step="0.1"
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Doğum Tarihi</label>
              <input
                type="date"
                value={form.birthDate}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              <p className="text-xs text-gray-400 mt-1">Bakım hatırlatıcıları için kullanılır</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition"
            >
              Kaydet
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-4 py-2.5 rounded-lg transition"
            >
              Vazgeç
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <SkeletonList count={3} />
      ) : pets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-emerald-200 py-16 flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mb-3">
            <PawPrint className="w-6 h-6 text-emerald-400" />
          </div>
          <p className="text-gray-500 text-sm">Henüz hayvan eklemedin.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {pets.map((pet) => (
            <div
              key={pet.id}
              className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-emerald-200 transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                  <PawPrint className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">{pet.name}</p>
                  <p className="text-sm text-gray-400 flex items-center gap-1.5">
                    {pet.species}
                    {pet.breed ? ` · ${pet.breed}` : ""}
                    {pet.weight ? (
                      <span className="inline-flex items-center gap-0.5">
                        · <Weight className="w-3 h-3" /> {pet.weight} kg
                      </span>
                    ) : null}
                    {pet.birthDate ? (
                      <span className="inline-flex items-center gap-0.5">
                        · <Cake className="w-3 h-3" /> {formatAge(pet.birthDate)}
                      </span>
                    ) : null}
                  </p>
                </div>
              </div>
              <button
                onClick={() => startEdit(pet)}
                className="flex items-center gap-1.5 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
              >
                <Pencil className="w-3.5 h-3.5" />
                Düzenle
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
