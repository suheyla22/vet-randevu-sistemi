import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../api/client";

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
  const [form, setForm] = useState({ name: "", species: "", breed: "", weight: "" });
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
    setForm({ name: "", species: "", breed: "", weight: "" });
    setEditingId(null);
    setShowForm(true);
  }

  function startEdit(pet: Pet) {
    setForm({
      name: pet.name,
      species: pet.species,
      breed: pet.breed ?? "",
      weight: pet.weight?.toString() ?? "",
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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Hayvanlarım</h1>
        <button
          onClick={startAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded"
        >
          + Hayvan Ekle
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow mb-6">
          {error && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
              {error}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Ad</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Tür (Kedi, Köpek...)</label>
              <input
                required
                value={form.species}
                onChange={(e) => setForm({ ...form, species: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Cins</label>
              <input
                value={form.breed}
                onChange={(e) => setForm({ ...form, breed: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Ağırlık (kg)</label>
              <input
                type="number"
                step="0.1"
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded">
              Kaydet
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-4 py-2 rounded"
            >
              Vazgeç
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-500">Yükleniyor...</p>
      ) : pets.length === 0 ? (
        <p className="text-gray-500">Henüz hayvan eklemedin.</p>
      ) : (
        <div className="grid gap-4">
          {pets.map((pet) => (
            <div key={pet.id} className="bg-white p-4 rounded-xl shadow flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">{pet.name}</p>
                <p className="text-sm text-gray-500">
                  {pet.species}
                  {pet.breed ? ` · ${pet.breed}` : ""}
                  {pet.weight ? ` · ${pet.weight} kg` : ""}
                </p>
              </div>
              <button onClick={() => startEdit(pet)} className="text-sm text-blue-600 hover:underline">
                Düzenle
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
