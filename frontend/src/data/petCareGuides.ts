export interface TimelineItem {
  age: string;
  title: string;
  detail: string;
  minAgeWeeks: number; // bu maddenin ilgili hale geldiği yaklaşık yaş (hafta cinsinden)
  recurring?: boolean; // "her yıl / haftalık" gibi tekrar eden, tek seferlik olmayan maddeler
}

export interface PetGuide {
  id: string;
  name: string;
  intro: string;
  care: string[];
  warnings: string[];
  timeline: TimelineItem[];
}

export const PET_GUIDES: PetGuide[] = [
  {
    id: "dog",
    name: "Köpek",
    intro:
      "Köpekler ırka göre değişen egzersiz ve bakım ihtiyacı olan, düzenli veteriner takibi gereken sadık dostlarımızdır.",
    care: [
      "Irka ve yaşa uygun günlük egzersiz (30 dakika – 2 saat)",
      "Yaşam evresine (yavru/yetişkin/yaşlı) uygun kaliteli mama",
      "Düzenli tımar: fırçalama, tırnak kesimi, kulak kontrolü",
      "İç ve dış parazitlere (kene, pire, kurt) karşı düzenli koruma",
      "Diş sağlığı için yıllık ağız/diş kontrolü",
    ],
    warnings: [
      "24 saatten uzun süren iştahsızlık veya halsizlik",
      "Tekrarlayan kusma ya da ishal",
      "Ani topallama veya hareket etmekte zorlanma",
      "Aşırı su içme/idrara çıkma değişiklikleri",
    ],
    timeline: [
      { age: "6-8 hafta", title: "Karma aşı (1. doz)", detail: "Parvovirus, distemper, hepatitis, parainfluenza'ya karşı ilk koruma.", minAgeWeeks: 6 },
      { age: "9-11 hafta", title: "Karma aşı (2. doz)", detail: "Bağışıklığın güçlendirilmesi için tekrar.", minAgeWeeks: 9 },
      { age: "12-14 hafta", title: "Karma aşı (3. doz) + Kuduz aşısı", detail: "Temel aşı serisinin tamamlanması.", minAgeWeeks: 12 },
      { age: "1 yaş", title: "Gençlik/yıllık rapel aşısı", detail: "Yavruluk döneminde oluşan bağışıklığı pekiştiren kritik bir tekrar dozu — bu aşının atlanması bağışıklığın zayıflamasına yol açabilir.", minAgeWeeks: 52 },
      { age: "Her yıl", title: "Yıllık rapel ve genel kontrol", detail: "Karma ve kuduz aşılarının yıllık tekrarı, kapsamlı sağlık taraması.", minAgeWeeks: 52, recurring: true },
    ],
  },
  {
    id: "cat",
    name: "Kedi",
    intro: "Kediler bağımsız yapılarına rağmen düzenli aşı, beslenme ve iç mekan güvenliği gerektirir.",
    care: [
      "Yaşına uygun kuru/yaş mama dengesi ve porsiyon kontrolü",
      "Kum kabının her gün temizlenmesi",
      "Tırmalama alanı ve düzenli tüy bakımı (özellikle uzun tüylülerde)",
      "5-6 aylık civarında kısırlaştırma değerlendirmesi",
      "Dışarı çıkan kediler için ekstra parazit koruması",
    ],
    warnings: [
      "Kum kabını kullanmayı bırakması (davranışsal ya da sağlık sorunu olabilir)",
      "Aşırı tüy yumağı çıkarma veya iştah kaybı",
      "Erkek kedilerde idrar yapamama — bu acil bir durumdur",
      "Saklanma, agresiflik gibi ani davranış değişiklikleri",
    ],
    timeline: [
      { age: "6-8 hafta", title: "Karma aşı - FVRCP (1. doz)", detail: "Panleukopenia, calicivirus, herpesvirus'a karşı ilk koruma.", minAgeWeeks: 6 },
      { age: "9-11 hafta", title: "Karma aşı (2. doz)", detail: "Bağışıklığın güçlendirilmesi.", minAgeWeeks: 9 },
      { age: "12-14 hafta", title: "Karma aşı (3. doz) + Kuduz aşısı", detail: "Temel aşı serisinin tamamlanması.", minAgeWeeks: 12 },
      { age: "1 yaş", title: "Gençlik/yıllık rapel aşısı", detail: "Yavruluk aşılarının etkisini pekiştiren önemli bir tekrar — özellikle dışarı çıkan kediler için atlanmamalı.", minAgeWeeks: 52 },
      { age: "Her yıl", title: "Yıllık rapel ve genel kontrol", detail: "Dış mekana çıkan kediler için Lösemi (FeLV) aşısı da değerlendirilmeli.", minAgeWeeks: 52, recurring: true },
    ],
  },
  {
    id: "bird",
    name: "Kuş",
    intro:
      "Muhabbet kuşu, kanarya gibi kafes kuşları hassas solunum sistemine sahiptir, ortam ve beslenme koşullarına duyarlıdır.",
    care: [
      "Kafesi gün ışığı alan ama cereyansız bir yerde tutun",
      "Dengeli tohum + taze meyve/sebze karışımı, günlük temiz su",
      "Sosyal türler için eş/arkadaş bulundurmayı düşünün",
      "Düzenli kafes temizliği ve tünek/kap hijyeni",
      "Yılda bir gaga ve tırnak kontrolü",
    ],
    warnings: [
      "Tünekte kabarık ve hareketsiz durma",
      "Ani tüy dökülmesi veya iştah kaybı",
      "Solunum güçlüğü — bu acil bir durumdur",
      "Yeni alınan kuşu 30 gün diğerlerinden ayrı (karantina) tutun",
    ],
    timeline: [
      { age: "İlk 30 gün", title: "Karantina", detail: "Yeni alınan kuş mevcut kuşlardan ayrı tutularak hastalık taşımadığından emin olunur.", minAgeWeeks: 0 },
      { age: "İlk hafta", title: "İlk veteriner kontrolü", detail: "Genel sağlık durumu ve parazit taraması.", minAgeWeeks: 1 },
      { age: "Yılda 1", title: "Rutin sağlık kontrolü", detail: "Kuşlarda standart bir aşı takvimi yoktur; düzenli klinik kontrol hastalıkları erken yakalamanın en etkili yoludur.", minAgeWeeks: 52, recurring: true },
    ],
  },
  {
    id: "rabbit",
    name: "Tavşan",
    intro: "Tavşanların sindirim sistemi son derece hassastır ve dişleri ömür boyu uzamaya devam eder.",
    care: [
      "Beslenmenin ağırlığı bol lifli kuru ot/saman olmalı",
      "Sürekli uzayan dişler için kemirilecek malzeme şart",
      "Ani mama değişikliğinden kaçının — sindirim sistemi çok hassastır",
      "Temiz, geniş, hareket edebileceği bir yaşam alanı",
      "Düzenli tırnak ve diş kontrolü",
    ],
    warnings: [
      "12 saatten uzun süre yemek/dışkı yapmaması ACİL bir durumdur (GI stasis riski)",
      "Aşırı salya akıntısı diş problemine işaret edebilir",
      "Ani hareketsizlik veya sırtını kamburlaştırma",
    ],
    timeline: [
      { age: "8-12 hafta", title: "Myxomatosis ve RHD aşıları", detail: "Bölgenize göre önerilen koruyucu aşılar — veterinerinizle görüşün.", minAgeWeeks: 8 },
      { age: "1 yaş", title: "Yıllık rapel aşısı", detail: "Koruyucu bağışıklığın sürdürülmesi için tekrar dozu.", minAgeWeeks: 52 },
      { age: "Her yıl", title: "Diş ve genel sağlık kontrolü", detail: "Sürekli uzayan dişlerin düzenli kontrolü önemlidir.", minAgeWeeks: 52, recurring: true },
    ],
  },
  {
    id: "fish",
    name: "Balık",
    intro: "Akvaryum balıklarının sağlığı büyük ölçüde su kalitesine ve ortam koşullarına bağlıdır.",
    care: [
      "Akvaryum boyutu tür ve balık sayısına uygun olmalı",
      "Su sıcaklığı, pH ve filtrasyonu düzenli kontrol edin",
      "Haftalık kısmi su değişimi yapın",
      "Tür uyumluluğuna dikkat ederek stoklama yapın",
      "Aşırı beslemeden kaçının — su kalitesini bozar",
    ],
    warnings: [
      "Yüzeyde toplanma veya dipte hareketsiz durma",
      "Gövdede beyaz noktalar (ich hastalığı belirtisi olabilir)",
      "Renk solması veya yüzgeç çürümesi",
    ],
    timeline: [
      { age: "Yeni balık alımında", title: "Karantina havuzu", detail: "Yeni balıkları 2-3 hafta ayrı bir havuzda gözlemleyerek hastalık bulaşmasını önleyin.", minAgeWeeks: 0 },
      { age: "Haftalık", title: "Su testi", detail: "Amonyak, nitrit, nitrat ve pH düzeylerinin kontrolü hastalıkları önlemenin en etkili yoludur.", minAgeWeeks: 0, recurring: true },
    ],
  },
];
