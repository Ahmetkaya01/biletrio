// path: src/lib/demo-events.ts
import type { Event } from "@/lib/types";

/**
 * Local catalog when Supabase is not configured / unreachable.
 * Auth + checkout still require a real Supabase project.
 */
export const DEMO_EVENTS: Event[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Meltem Açık Hava Konseri",
    slug: "meltem-acik-hava-konseri",
    description: "Boğaz manzarasında canlı müzik gecesi. Açılış 20:00.",
    type: "concert",
    price: 750,
    total_capacity: 500,
    remaining_capacity: 5,
    meta_data: {
      city: "İstanbul",
      venue: "KüçükÇiftlik Park",
      age_limit: 18,
      doors_open: "19:00",
      category: "concert",
      date_label: "15 Ağustos 2026",
      image_tone: "rose",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-01T10:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111112",
    title: "Gökhan Türkmen Konseri",
    slug: "gokhan-turkmen-istanbul",
    description: "Harbiye’de unutulmaz bir gece.",
    type: "concert",
    price: 1100,
    total_capacity: 3000,
    remaining_capacity: 840,
    meta_data: {
      city: "İstanbul",
      venue: "Harbiye Cemil Topuzlu Açıkhava",
      age_limit: 16,
      category: "concert",
      date_label: "12 Ağustos 2026",
      image_tone: "indigo",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-01T11:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111113",
    title: "Halkekmag Fest",
    slug: "halkekmag-fest",
    description: "Wegh · Güneş · Yung Ouzo",
    type: "concert",
    price: 1000,
    total_capacity: 8000,
    remaining_capacity: 2100,
    meta_data: {
      city: "İstanbul",
      venue: "KüçükÇiftlik Park",
      age_limit: 18,
      category: "concert",
      date_label: "25 Temmuz 2026",
      image_tone: "amber",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-01T12:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-111111111114",
    title: "ONE MORE",
    slug: "one-more-istanbul",
    description: "Zorlu PSM sahnesinde özel gece.",
    type: "concert",
    price: 2200,
    total_capacity: 1200,
    remaining_capacity: 310,
    meta_data: {
      city: "İstanbul",
      venue: "Zorlu PSM - Turkcell Sahnesi",
      age_limit: 18,
      category: "concert",
      date_label: "16 Kasım 2026",
      image_tone: "slate",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-01T13:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    title: "Ankara Caz Gecesi",
    slug: "ankara-caz-gecesi",
    description: "Yerel ve uluslararası caz sanatçılarıyla samimi bir akşam.",
    type: "concert",
    price: 450,
    total_capacity: 200,
    remaining_capacity: 200,
    meta_data: {
      city: "Ankara",
      venue: "CerModern Amfi",
      age_limit: 16,
      doors_open: "18:30",
      category: "concert",
      date_label: "3 Eylül 2026",
      image_tone: "teal",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-02T10:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222223",
    title: "Gırgıriye Müzikali",
    slug: "girgiriye-muzikali",
    description: "Klasik müzikal Oran Açıkhava’da.",
    type: "concert",
    price: 1350,
    total_capacity: 2500,
    remaining_capacity: 900,
    meta_data: {
      city: "Ankara",
      venue: "Oran Açıkhava Sahnesi",
      age_limit: 7,
      category: "concert",
      date_label: "6 Eylül 2026",
      image_tone: "amber",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-02T11:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222224",
    title: "Nilüfer Konseri",
    slug: "nilufer-ankara",
    description: "Ankara açıkhavada Nilüfer.",
    type: "concert",
    price: 1500,
    total_capacity: 4000,
    remaining_capacity: 1200,
    meta_data: {
      city: "Ankara",
      venue: "Oran Açıkhava Sahnesi",
      age_limit: 16,
      category: "concert",
      date_label: "12 Ağustos 2026",
      image_tone: "rose",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-02T12:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444441",
    title: "Yalın — Bir Büyülü Gece",
    slug: "yalin-izmir",
    description: "Bornova Açıkhava’da Yalın.",
    type: "concert",
    price: 1990,
    total_capacity: 5000,
    remaining_capacity: 1800,
    meta_data: {
      city: "İzmir",
      venue: "Bornova Aşık Veysel Açıkhava",
      age_limit: 16,
      category: "concert",
      date_label: "21 Ağustos 2026",
      image_tone: "sky",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-04T10:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444442",
    title: "Blok3 — Kayıp Persona",
    slug: "blok3-izmir",
    description: "İzmir Arena’da Blok3.",
    type: "concert",
    price: 1500,
    total_capacity: 6000,
    remaining_capacity: 2400,
    meta_data: {
      city: "İzmir",
      venue: "İzmir Arena",
      age_limit: 18,
      category: "concert",
      date_label: "13 Ağustos 2026",
      image_tone: "slate",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-04T11:00:00.000Z",
  },
  {
    id: "55555555-5555-4555-8555-555555555551",
    title: "Cem Adrian Konseri",
    slug: "cem-adrian-antalya",
    description: "Antalya Açıkhava’da Cem Adrian.",
    type: "concert",
    price: 1300,
    total_capacity: 3500,
    remaining_capacity: 1100,
    meta_data: {
      city: "Antalya",
      venue: "Antalya Açıkhava",
      age_limit: 16,
      category: "concert",
      date_label: "24 Temmuz 2026",
      image_tone: "amber",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-05T10:00:00.000Z",
  },
  {
    id: "66666666-6666-4666-8666-666666666661",
    title: "mor ve ötesi",
    slug: "mor-ve-otesi-bursa",
    description: "Bursa Kültürpark’ta mor ve ötesi.",
    type: "concert",
    price: 1500,
    total_capacity: 4500,
    remaining_capacity: 1600,
    meta_data: {
      city: "Bursa",
      venue: "Bursa Kültürpark Açıkhava",
      age_limit: 16,
      category: "concert",
      date_label: "20 Eylül 2026",
      image_tone: "indigo",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-06T10:00:00.000Z",
  },
  {
    id: "77777777-7777-4777-8777-777777777771",
    title: "Tokat Kalesi Akşam Konseri",
    slug: "tokat-kalesi-konser",
    description: "Tarihi kale manzarasında akustik gece.",
    type: "concert",
    price: 650,
    total_capacity: 800,
    remaining_capacity: 420,
    meta_data: {
      city: "Tokat",
      venue: "Tokat Kalesi Açıkhava",
      age_limit: 12,
      category: "concert",
      date_label: "30 Ağustos 2026",
      image_tone: "amber",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-07T10:00:00.000Z",
  },
  {
    id: "88888888-8888-4888-8888-888888888881",
    title: "Sivas Kongre Meydanı Festivali",
    slug: "sivas-kongre-festivali",
    description: "Yerel sanatçılar ve halk oyunları gecesi.",
    type: "concert",
    price: 480,
    total_capacity: 2000,
    remaining_capacity: 950,
    meta_data: {
      city: "Sivas",
      venue: "Kongre Meydanı",
      age_limit: 7,
      category: "concert",
      date_label: "5 Eylül 2026",
      image_tone: "teal",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-07T11:00:00.000Z",
  },
  {
    id: "99999999-9999-4999-8999-999999999991",
    title: "Amasya Yeşilırmak Sahil Konseri",
    slug: "amasya-yesilirmak-konser",
    description: "Yeşilırmak kenarında açık hava konseri.",
    type: "concert",
    price: 720,
    total_capacity: 1500,
    remaining_capacity: 610,
    meta_data: {
      city: "Amasya",
      venue: "Yeşilırmak Sahil Sahnesi",
      age_limit: 12,
      category: "concert",
      date_label: "18 Ağustos 2026",
      image_tone: "sky",
    },
    itinerary: [],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-07T12:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    title: "Kapadokya Balon & Peri Bacaları Turu",
    slug: "kapadokya-gunubirlik-tur",
    description:
      "Erken kalkış, balon izleme noktası, yürüyüş ve yerel lezzetler.",
    type: "tour",
    price: 1890,
    total_capacity: 40,
    remaining_capacity: 40,
    meta_data: {
      city: "Nevşehir",
      duration_days: 1,
      meeting_point: "Göreme Merkez Otogar",
      venue: "Göreme",
      includes_accommodation: false,
      category: "tour",
      difficulty: "kolay",
      date_label: "Her gün",
      image_tone: "teal",
    },
    itinerary: [
      {
        day: 1,
        title: "Balon izleme & peri bacaları",
        summary:
          "Sabah balon alanı, öğlen Göreme açık hava müzesi, akşam dönüş.",
        items: [
          "05:30 — Toplanma ve transfer",
          "06:15 — Balon izleme noktası",
          "10:00 — Göreme açık hava müzesi",
          "13:00 — Öğle yemeği (dahil)",
          "16:30 — Dönüş",
        ],
      },
    ],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-03T10:00:00.000Z",
  },
  {
    id: "a1111111-1111-4111-8111-111111111101",
    title: "Ballıca Mağarası Günübirlik Turu",
    slug: "tokat-ballica-magarasi-turu",
    description:
      "Pazar ilçesindeki Ballıca Mağarası’nda damlataşlar, salonda rehberli gezi ve çevre yürüyüşü. Öğle yemeği dahil.",
    type: "tour",
    price: 890,
    total_capacity: 35,
    remaining_capacity: 28,
    meta_data: {
      city: "Tokat",
      duration_days: 1,
      meeting_point: "Tokat Merkez Otogar — A Kapısı",
      venue: "Ballıca Mağarası, Pazar",
      includes_accommodation: false,
      category: "tour",
      difficulty: "kolay",
      date_label: "10 Ağustos 2026",
      image_tone: "teal",
    },
    itinerary: [
      {
        day: 1,
        title: "Ballıca Mağarası keşfi",
        summary:
          "Tokat merkezden transfer, mağara içi rehberli tur, Pazar’da yerel lezzet molası.",
        items: [
          "08:00 — Tokat Otogar toplanma",
          "09:15 — Ballıca Mağarası giriş ve rehberli gezi",
          "12:30 — Öğle yemeği (dahil)",
          "14:00 — Pazar çarşı / fotoğraf molası",
          "16:30 — Tokat merkeze dönüş",
        ],
      },
    ],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-08T09:00:00.000Z",
  },
  {
    id: "a1111111-1111-4111-8111-111111111102",
    title: "Niksar Kalesi & Çamiçi Yaylası Turu",
    slug: "tokat-niksar-camici-turu",
    description:
      "Niksar’ın tarihi kalesi, çınaraltı çarşısı ve Çamiçi Yaylası’nda doğa molası. Serin yayla havası ve manzara.",
    type: "tour",
    price: 980,
    total_capacity: 30,
    remaining_capacity: 30,
    meta_data: {
      city: "Tokat",
      duration_days: 1,
      meeting_point: "Tokat Meydan Belediye Önü",
      venue: "Niksar & Çamiçi Yaylası",
      includes_accommodation: false,
      category: "tour",
      difficulty: "orta",
      date_label: "17 Ağustos 2026",
      image_tone: "sky",
    },
    itinerary: [
      {
        day: 1,
        title: "Niksar tarihi & yayla",
        summary: "Kale ve çarşı gezisi, öğleden sonra Çamiçi Yaylası yürüyüşü.",
        items: [
          "07:30 — Meydan toplanma",
          "09:00 — Niksar Kalesi ve tarihi çarşı",
          "12:00 — Öğle yemeği (Niksar)",
          "14:00 — Çamiçi Yaylası doğa yürüyüşü",
          "17:30 — Dönüş",
        ],
      },
    ],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-08T09:10:00.000Z",
  },
  {
    id: "a1111111-1111-4111-8111-111111111103",
    title: "Zile Kalesi & Tarihi Kent Turu",
    slug: "tokat-zile-kalesi-turu",
    description:
      "Zile Kalesi, Roma döneminden izler, Zile çarşısı ve yöresel lezzetler. Günübirlik kültür turu.",
    type: "tour",
    price: 750,
    total_capacity: 40,
    remaining_capacity: 33,
    meta_data: {
      city: "Tokat",
      duration_days: 1,
      meeting_point: "Tokat Merkez — Gazi Osman Paşa Anıtı",
      venue: "Zile",
      includes_accommodation: false,
      category: "tour",
      difficulty: "kolay",
      date_label: "24 Ağustos 2026",
      image_tone: "amber",
    },
    itinerary: [
      {
        day: 1,
        title: "Zile keşfi",
        summary: "Kale tırmanışı, müze ve çarşı gezisi, öğle molası.",
        items: [
          "08:30 — Anıt önü toplanma",
          "09:45 — Zile Kalesi",
          "11:30 — Tarihi çarşı ve müze",
          "13:00 — Öğle yemeği (dahil)",
          "15:30 — Tokat’a dönüş",
        ],
      },
    ],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-08T09:20:00.000Z",
  },
  {
    id: "a1111111-1111-4111-8111-111111111104",
    title: "Tokat Merkez Kültür Turu",
    slug: "tokat-merkez-kultur-turu",
    description:
      "Tokat Kalesi, Gök Medrese, Latifoğlu Konağı, Bedesten ve tarihi hanlar. Şehri rehberle bir günde dolaşın.",
    type: "tour",
    price: 620,
    total_capacity: 45,
    remaining_capacity: 41,
    meta_data: {
      city: "Tokat",
      duration_days: 1,
      meeting_point: "Tokat Saat Kulesi Önü",
      venue: "Tokat Merkez",
      includes_accommodation: false,
      category: "tour",
      difficulty: "kolay",
      date_label: "31 Ağustos 2026",
      image_tone: "violet",
    },
    itinerary: [
      {
        day: 1,
        title: "Tarihi Tokat yürüyüşü",
        summary:
          "Kale manzarası, medrese ve konak ziyaretleri, bedesten çarşısı.",
        items: [
          "09:00 — Saat Kulesi toplanma",
          "09:30 — Tokat Kalesi",
          "11:00 — Gök Medrese & Latifoğlu Konağı",
          "13:00 — Öğle yemeği (Tokat kebabı — dahil)",
          "14:30 — Bedesten ve tarihi hanlar",
          "16:00 — Tur bitişi",
        ],
      },
    ],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-08T09:30:00.000Z",
  },
  {
    id: "a1111111-1111-4111-8111-111111111105",
    title: "Kaz Gölü Doğa & Kuş Gözlemi Turu",
    slug: "tokat-kaz-golu-turu",
    description:
      "Kaz Gölü çevresinde doğa yürüyüşü, kuş gözlemi ve piknik. Sabah erken çıkış, akşamüstü dönüş.",
    type: "tour",
    price: 840,
    total_capacity: 25,
    remaining_capacity: 25,
    meta_data: {
      city: "Tokat",
      duration_days: 1,
      meeting_point: "Tokat Üniversite Kavşağı — Tur otobüsü",
      venue: "Kaz Gölü",
      includes_accommodation: false,
      category: "tour",
      difficulty: "orta",
      date_label: "7 Eylül 2026",
      image_tone: "slate",
    },
    itinerary: [
      {
        day: 1,
        title: "Göl & doğa",
        summary:
          "Rehber eşliğinde kuş gözlemi, kısa yürüyüş parkuru, açık hava öğle molası.",
        items: [
          "06:30 — Kavşak toplanma",
          "07:45 — Kaz Gölü kuş gözlem noktası",
          "10:30 — Doğa yürüyüşü",
          "12:30 — Piknik öğle (dahil)",
          "15:00 — Serbest zaman / fotoğraf",
          "17:00 — Dönüş",
        ],
      },
    ],
    organizer_id: "00000000-0000-4000-8000-000000000001",
    status: "published",
    created_at: "2026-07-08T09:40:00.000Z",
  },
];

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  if (!url || !anon) return false;
  if (url.includes("example.supabase.co")) return false;
  if (url.includes("YOUR_PROJECT_REF")) return false;
  if (anon === "your-anon-key") return false;
  if (anon.includes(".example") || anon.endsWith(".example")) return false;
  return true;
}

export function filterDemoEvents(opts: {
  q?: string;
  city?: string;
  category?: string;
}): Event[] {
  const q = opts.q?.trim().toLocaleLowerCase("tr") ?? "";
  const city = opts.city?.trim() ?? "";
  const category = opts.category?.trim() ?? "";

  return DEMO_EVENTS.filter((event) => {
    if (category === "concert" || category === "tour") {
      if (event.type !== category) return false;
    }
    if (city) {
      const eventCity =
        typeof event.meta_data.city === "string" ? event.meta_data.city : "";
      if (eventCity !== city) return false;
    }
    if (q) {
      const hay = `${event.title} ${event.description}`.toLocaleLowerCase(
        "tr",
      );
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getDemoEventBySlug(slug: string): Event | undefined {
  return DEMO_EVENTS.find((e) => e.slug === slug);
}

export function groupEventsByCity(events: Event[]): Record<string, Event[]> {
  return events.reduce<Record<string, Event[]>>((acc, event) => {
    const city =
      typeof event.meta_data?.city === "string"
        ? event.meta_data.city
        : "Diğer";
    (acc[city] ??= []).push(event);
    return acc;
  }, {});
}

export function groupEventsByType(
  events: Event[],
): Record<"concert" | "tour", Event[]> {
  return {
    concert: events.filter((e) => e.type === "concert"),
    tour: events.filter((e) => e.type === "tour"),
  };
}
