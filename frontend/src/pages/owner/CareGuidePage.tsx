import { useState } from "react";
import {
  Dog,
  Cat,
  Bird,
  Rabbit,
  Fish,
  Sparkles,
  AlertTriangle,
  Syringe,
  Info,
} from "lucide-react";
import { PET_GUIDES } from "../../data/petCareGuides";

const ICONS: Record<string, typeof Dog> = { dog: Dog, cat: Cat, bird: Bird, rabbit: Rabbit, fish: Fish };

export function CareGuidePage() {
  const [selected, setSelected] = useState(PET_GUIDES[0].id);
  const guide = PET_GUIDES.find((g) => g.id === selected)!;
  const Icon = ICONS[guide.id];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-800">Bakım Rehberi</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          En yaygın evcil hayvanlar için genel bakım önerileri ve aşı takvimleri
        </p>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {PET_GUIDES.map((g) => {
          const TabIcon = ICONS[g.id];
          const active = g.id === selected;
          return (
            <button
              key={g.id}
              onClick={() => setSelected(g.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition ${
                active
                  ? "bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-200"
                  : "bg-white border-gray-200 text-gray-600 hover:border-emerald-300"
              }`}
            >
              <TabIcon className="w-4 h-4" />
              {g.name}
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
            <Icon className="w-7 h-7 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{guide.name}</h2>
            <p className="text-sm text-gray-500 mt-0.5">{guide.intro}</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6">
          <h3 className="flex items-center gap-2 font-medium text-gray-800 mb-4">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            Genel Bakım
          </h3>
          <ul className="space-y-2.5">
            {guide.care.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-amber-100 shadow-sm p-6">
          <h3 className="flex items-center gap-2 font-medium text-gray-800 mb-4">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Dikkat Edilmesi Gerekenler
          </h3>
          <ul className="space-y-2.5">
            {guide.warnings.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 mb-6">
        <h3 className="flex items-center gap-2 font-medium text-gray-800 mb-5">
          <Syringe className="w-4 h-4 text-emerald-600" />
          Aşı ve Sağlık Takvimi
        </h3>
        <div className="space-y-0">
          {guide.timeline.map((item, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                {i < guide.timeline.length - 1 && <span className="w-px flex-1 bg-emerald-100 my-1" />}
              </div>
              <div className={i < guide.timeline.length - 1 ? "pb-5" : ""}>
                <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">{item.age}</span>
                <p className="text-sm font-medium text-gray-800 mt-0.5">{item.title}</p>
                <p className="text-sm text-gray-500 mt-0.5">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2 text-xs text-gray-400 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
        <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        Bu bilgiler genel bir rehber niteliğindedir; hayvanının ırkı, bölgesi ve sağlık geçmişine göre değişebilir.
        Kesin aşı takvimi ve tedavi kararları için mutlaka bir veterinere danışılmalıdır.
      </div>
    </div>
  );
}
