import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Dog,
  Cat,
  Bird,
  Rabbit,
  Fish,
  Cake,
  BellRing,
  Clock,
  RefreshCw,
  CheckCircle2,
  Circle,
  Info,
} from "lucide-react";
import { api } from "../../api/client";
import { SkeletonList } from "../../components/Skeleton";
import { PET_GUIDES } from "../../data/petCareGuides";
import { APPOINTMENT_TYPES } from "../../data/appointmentTypes";
import { ageInWeeks, formatAge, formatWeeksAsDuration, careItemStatus } from "../../utils/petAge";

const SPECIES_ICONS: Record<string, typeof Dog> = { dog: Dog, cat: Cat, bird: Bird, rabbit: Rabbit, fish: Fish };

interface Pet {
  id: string;
  name: string;
  species: string;
  birthDate: string | null;
}

interface CareAppointment {
  id: string;
  type: string;
  date: string;
}

export function CareRemindersPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [birthDateInput, setBirthDateInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState<CareAppointment[] | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/pets");
      setPets(data.pets);
      if (data.pets.length > 0) setSelectedId(data.pets[0].id);
      setLoading(false);
    })();
  }, []);

  const selectedPet = pets.find((p) => p.id === selectedId) ?? null;
  const guide = useMemo(
    () => (selectedPet ? PET_GUIDES.find((g) => g.name === selectedPet.species) ?? null : null),
    [selectedPet]
  );

  useEffect(() => {
    setHistory(null);
    if (!selectedPet?.birthDate) return;
    (async () => {
      const { data } = await api.get(`/pets/${selectedPet.id}/care-history`);
      setHistory(data.appointments);
    })();
  }, [selectedPet?.id, selectedPet?.birthDate]);

  async function saveBirthDate(petId: string) {
    if (!birthDateInput) return;
    setSaving(true);
    const { data } = await api.put(`/pets/${petId}`, { birthDate: birthDateInput });
    setPets((prev) => prev.map((p) => (p.id === petId ? data.pet : p)));
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <SkeletonList count={3} />
      </div>
    );
  }

  if (pets.length === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-800">Bakım Hatırlatıcıları</h1>
        </div>
        <div className="bg-white rounded-2xl border border-dashed border-emerald-200 py-16 flex flex-col items-center">
          <BellRing className="w-8 h-8 text-emerald-300 mb-3" />
          <p className="text-gray-500 text-sm mb-4">
            Hatırlatıcıları görebilmek için önce bir hayvan eklemen gerekiyor.
          </p>
          <Link to="/pets" className="text-emerald-600 font-medium text-sm hover:underline">
            Hayvan Ekle
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">Bakım Hatırlatıcıları</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Yaşına göre kişiselleştirilmiş bakım/aşı hatırlatıcıları ve geçmiş kontrol listesi
        </p>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {pets.map((pet) => {
          const petGuide = PET_GUIDES.find((g) => g.name === pet.species);
          const Icon = petGuide ? SPECIES_ICONS[petGuide.id] : Dog;
          const active = pet.id === selectedId;
          return (
            <button
              key={pet.id}
              onClick={() => {
                setSelectedId(pet.id);
                setBirthDateInput("");
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition ${
                active
                  ? "bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-200"
                  : "bg-white border-gray-200 text-gray-600 hover:border-emerald-300"
              }`}
            >
              <Icon className="w-4 h-4" />
              {pet.name}
            </button>
          );
        })}
      </div>

      {selectedPet && !selectedPet.birthDate && (
        <div className="bg-white rounded-2xl border border-amber-200 shadow-sm p-6 mb-6">
          <h3 className="flex items-center gap-2 font-medium text-gray-800 mb-2">
            <Cake className="w-4 h-4 text-amber-500" />
            {selectedPet.name} için yaş bilgisi gerekiyor
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            Kişiselleştirilmiş hatırlatıcılar gösterebilmek için önce doğum tarihini öğrenmemiz gerekiyor.
          </p>
          <div className="flex gap-2">
            <input
              type="date"
              value={birthDateInput}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setBirthDateInput(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <button
              disabled={!birthDateInput || saving}
              onClick={() => saveBirthDate(selectedPet.id)}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition"
            >
              {saving ? "Kaydediliyor..." : "Kaydet"}
            </button>
          </div>
        </div>
      )}

      {selectedPet?.birthDate && !guide && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6 text-sm text-gray-500">
          "{selectedPet.species}" türü için henüz bir bakım rehberimiz yok. Şu an için Kedi, Köpek, Kuş, Tavşan,
          Balık türleri destekleniyor.
        </div>
      )}

      {selectedPet?.birthDate && guide && (
        <>
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 mb-6 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
              <Cake className="w-7 h-7 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                {selectedPet.name} · {formatAge(selectedPet.birthDate)}
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">{guide.name} bakım takvimine göre hatırlatıcılar</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 mb-6">
            <h3 className="flex items-center gap-2 font-medium text-gray-800 mb-5">
              <BellRing className="w-4 h-4 text-emerald-600" />
              Yaşına Göre Hatırlatıcılar
            </h3>
            <div className="space-y-3">
              {[...guide.timeline]
                .sort((a, b) => a.minAgeWeeks - b.minAgeWeeks)
                .map((item, i) => {
                  const ageWeeks = ageInWeeks(selectedPet.birthDate!);
                  const status = careItemStatus(ageWeeks, item.minAgeWeeks, item.recurring);
                  return (
                    <div
                      key={i}
                      className={`flex items-start gap-3 rounded-xl border p-4 ${
                        status === "upcoming"
                          ? "border-gray-100 bg-gray-50/50"
                          : status === "recurring"
                            ? "border-sky-100 bg-sky-50/50"
                            : "border-amber-200 bg-amber-50/60"
                      }`}
                    >
                      <div className="shrink-0 mt-0.5">
                        {status === "upcoming" && <Clock className="w-4 h-4 text-gray-400" />}
                        {status === "recurring" && <RefreshCw className="w-4 h-4 text-sky-500" />}
                        {status === "due" && <BellRing className="w-4 h-4 text-amber-500" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-gray-800">{item.title}</p>
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                              status === "upcoming"
                                ? "bg-gray-100 text-gray-500"
                                : status === "recurring"
                                  ? "bg-sky-100 text-sky-700"
                                  : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {status === "upcoming"
                              ? `${formatWeeksAsDuration(item.minAgeWeeks - ageWeeks)} sonra`
                              : status === "recurring"
                                ? "Düzenli tekrar"
                                : "Bu döneme ait"}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{item.age}</p>
                        <p className="text-sm text-gray-500 mt-1">{item.detail}</p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 mb-6">
            <h3 className="flex items-center gap-2 font-medium text-gray-800 mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Geçmiş Kontrol Listesi
            </h3>
            <p className="text-xs text-gray-400 mb-5">
              {selectedPet.name} için tamamlanmış randevulara göre — hangi bakım kategorileri daha önce yapıldı
            </p>
            {history === null ? (
              <SkeletonList count={3} />
            ) : (
              <div className="grid sm:grid-cols-2 gap-2.5">
                {APPOINTMENT_TYPES.map((t) => {
                  const matches = history.filter((h) => h.type === t.value);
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
            )}
          </div>

          <div className="flex items-start gap-2 text-xs text-gray-400 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            Bu hatırlatıcılar genel bir rehber niteliğindedir; kesin karar için veterinerine danış.
          </div>
        </>
      )}
    </div>
  );
}
