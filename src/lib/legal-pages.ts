// path: src/lib/legal-pages.ts
export type LegalSection = {
  heading: string;
  paragraphs: string[];
};

export type LegalPage = {
  slug: string;
  title: string;
  description: string;
  updatedAt: string;
  sections: LegalSection[];
};

export const LEGAL_PAGES: LegalPage[] = [
  {
    slug: "hakkimizda",
    title: "Hakkımızda",
    description: "Biletrio’nun amacı ve yaklaşımı.",
    updatedAt: "21 Temmuz 2026",
    sections: [
      {
        heading: "Kimiz?",
        paragraphs: [
          "Biletrio, şehir bazlı konser ve tur organizasyonlarını tek platformda buluşturan bir bilet keşif ve satış deneyimidir.",
          "Amacımız; kullanıcıların üyelik zorunluluğu olmadan etkinlikleri keşfetmesini, bilet alırken ise güvenli ve şeffaf bir süreç yaşamasını sağlamaktır.",
        ],
      },
      {
        heading: "Ne sunuyoruz?",
        paragraphs: [
          "Konserler ve turlar ayrı kataloglarda listelenir. Şehir filtresi, arama ve organizatör paneli ile uçtan uca bir akış sunarız.",
          "Organizatör başvuruları manuel onayla ilerler; böylece yayınlanan etkinliklerde kalite ve güven önceliklidir.",
        ],
      },
    ],
  },
  {
    slug: "gizlilik",
    title: "Gizlilik",
    description: "Kişisel verilerinizin işlenmesine dair özet bilgilendirme.",
    updatedAt: "21 Temmuz 2026",
    sections: [
      {
        heading: "Topladığımız veriler",
        paragraphs: [
          "Hesap oluştururken e-posta, ad-soyad ve oturum bilgileri; bilet işlemlerinde sipariş ve iletişim bilgileri işlenebilir.",
          "Ödeme aşamasında kart verileri, mock ödeme dışında üçüncü taraf ödeme altyapısı üzerinden işlenir; Biletrio kart numarası saklamaz.",
        ],
      },
      {
        heading: "Kullanım amaçları",
        paragraphs: [
          "Veriler; hizmet sunumu, bilet doğrulama, müşteri desteği, güvenlik ve yasal yükümlülükler için kullanılır.",
          "Pazarlama iletişimleri yalnızca açık rızanız varsa gönderilir. Ayrıntılar için Açık Rıza Beyanı ve KVKK metnine bakınız.",
        ],
      },
    ],
  },
  {
    slug: "kullanim-kosullari",
    title: "Kullanım Koşulları",
    description: "Biletrio platformunu kullanırken geçerli genel şartlar.",
    updatedAt: "21 Temmuz 2026",
    sections: [
      {
        heading: "Hizmetin kapsamı",
        paragraphs: [
          "Biletrio; etkinlik keşfi, sepet, bilet satışı ve organizatör araçları sunar. Etkinlik içerikleri organizatörlerin sorumluluğundadır.",
          "Platformu yasadışı amaçlarla kullanmak, sistem güvenliğini bozmaya çalışmak veya sahte işlem oluşturmak yasaktır.",
        ],
      },
      {
        heading: "Hesap ve sorumluluk",
        paragraphs: [
          "Hesap bilgilerinizin gizliliğinden siz sorumlusunuz. Şüpheli erişimde destek@biletrio.com adresine bildirim yapmanızı öneririz.",
          "Fiyat, kontenjan ve iptal koşulları etkinlik sayfasında belirtilir; satın alma öncesi bu bilgileri kontrol etmeniz gerekir.",
        ],
      },
    ],
  },
  {
    slug: "kullanici-sozlesmesi",
    title: "Kullanıcı Sözleşmesi",
    description: "Platform kullanıcıları ile Biletrio arasındaki sözleşme özeti.",
    updatedAt: "21 Temmuz 2026",
    sections: [
      {
        heading: "Taraflar",
        paragraphs: [
          "Bu sözleşme, Biletrio platformunu ziyaret eden veya hesap oluşturan kullanıcı ile Biletrio arasında akdedilmiş sayılır.",
        ],
      },
      {
        heading: "Kullanıcı yükümlülükleri",
        paragraphs: [
          "Doğru bilgi vermek, biletleri üçüncü kişilere usulsüz devretmemek ve etkinlik kurallarına uymak kullanıcının sorumluluğundadır.",
          "QR bilet doğrulama yalnızca yetkili organizatör/giriş noktaları tarafından yapılmalıdır.",
        ],
      },
    ],
  },
  {
    slug: "uyelik-sozlesmesi",
    title: "Üyelik Sözleşmesi",
    description: "Biletrio üyelik hesabı oluşturma ve kullanım şartları.",
    updatedAt: "21 Temmuz 2026",
    sections: [
      {
        heading: "Üyelik",
        paragraphs: [
          "Üyelik; bilet geçmişi, iptal işlemleri ve tercihlerinizin yönetimi için gereklidir. Katalogu üyeliksiz gezebilirsiniz.",
          "Üyelik, e-posta doğrulama ve geçerli iletişim bilgisi ile aktifleşir. Bir kişi adına birden fazla kötüye kullanım hesabı kapatılabilir.",
        ],
      },
      {
        heading: "İptal ve hesap silme",
        paragraphs: [
          "Hesabınızı kapatma taleplerinizi destek kanalımız üzerinden iletebilirsiniz. Yasal saklama süreleri saklıdır.",
        ],
      },
    ],
  },
  {
    slug: "kisisel-verilerin-korunmasi",
    title: "Kişisel Verilerin Korunması",
    description: "6698 sayılı KVKK kapsamında aydınlatma metni özeti.",
    updatedAt: "21 Temmuz 2026",
    sections: [
      {
        heading: "Veri sorumlusu",
        paragraphs: [
          "Kişisel verileriniz, Biletrio markası altında hizmet sunan veri sorumlusu tarafından KVKK’ya uygun işlenir.",
          "Başvuru haklarınız (erişim, düzeltme, silme, itiraz vb.) için kvkk@biletrio.com adresine yazılı talep iletebilirsiniz.",
        ],
      },
      {
        heading: "Aktarım ve güvenlik",
        paragraphs: [
          "Altyapı sağlayıcıları (ör. barındırma, kimlik doğrulama) ile sınırlı ve amaçla bağlı veri aktarımı yapılabilir.",
          "Teknik ve idari tedbirlerle yetkisiz erişime karşı koruma hedeflenir; mutlak güvenlik garanti edilemez.",
        ],
      },
    ],
  },
  {
    slug: "cerez-politikasi",
    title: "Çerez Politikası",
    description: "Sitede kullanılan çerez türleri ve amaçları.",
    updatedAt: "21 Temmuz 2026",
    sections: [
      {
        heading: "Çerez nedir?",
        paragraphs: [
          "Çerezler, site deneyimini sürdürmek için cihazınızda saklanan küçük metin dosyalarıdır.",
        ],
      },
      {
        heading: "Hangi çerezleri kullanırız?",
        paragraphs: [
          "Zorunlu çerezler: oturum, güvenlik ve sepet işlevleri için gereklidir.",
          "İşlevsel / analitik çerezler: tercihlerinizi hatırlamak ve performansı anlamak için kullanılabilir. Bunları Çerez Tercihleri sayfasından yönetebilirsiniz.",
        ],
      },
    ],
  },
  {
    slug: "acik-riza-beyani",
    title: "Açık Rıza Beyanı",
    description: "Pazarlama ve iletişim için açık rıza bilgilendirmesi.",
    updatedAt: "21 Temmuz 2026",
    sections: [
      {
        heading: "Kapsam",
        paragraphs: [
          "Kampanya, yenilik ve etkinlik duyuruları yalnızca açık rızanız varsa e-posta veya benzeri kanallarla gönderilir.",
          "Rızanızı dilediğiniz zaman geri çekebilirsiniz; bu durum bilet hizmetlerinin sunulmasını engellemez.",
        ],
      },
    ],
  },
  {
    slug: "ticari-elektronik-ileti",
    title: "Ticari Elektronik İleti Bilgilendirme Metni",
    description: "6563 sayılı Kanun kapsamında ticari ileti bilgilendirmesi.",
    updatedAt: "21 Temmuz 2026",
    sections: [
      {
        heading: "Bilgilendirme",
        paragraphs: [
          "Ticari elektronik iletiler; onayınız çerçevesinde ürün, hizmet, kampanya ve benzeri içerikleri kapsayabilir.",
          "Ret / abonelikten çıkma imkânı her iletide veya destek kanalı üzerinden sağlanır.",
        ],
      },
    ],
  },
  {
    slug: "iade-garantisi",
    title: "İade Garantisi Hizmet Koşulları",
    description: "Bilet iptal ve iade süreçlerine dair koşullar.",
    updatedAt: "21 Temmuz 2026",
    sections: [
      {
        heading: "Genel kural",
        paragraphs: [
          "İade imkânı etkinliğin iptal/erteleme durumuna, organizatör politikasına ve biletin kullanılmamış olmasına bağlıdır.",
          "Uygun talepler “Biletlerim” üzerinden veya destek ekibi aracılığıyla iletilir; onaylanan iadeler ödeme yöntemine göre iade edilir.",
        ],
      },
      {
        heading: "İstisnalar",
        paragraphs: [
          "Kullanılmış (QR doğrulanmış) biletler, kişiye özel / transfer edilemez biletler ve organizatörün açıkça iade dışı bıraktığı etkinlikler kapsam dışıdır.",
        ],
      },
    ],
  },
  {
    slug: "destek",
    title: "Destek",
    description: "Yardım kanalları ve yanıt süreleri.",
    updatedAt: "21 Temmuz 2026",
    sections: [
      {
        heading: "Nasıl yardım alırım?",
        paragraphs: [
          "Sipariş, bilet ve hesap konularında destek@biletrio.com adresine yazabilir veya İletişim formunu kullanabilirsiniz.",
          "Organizatör paneli ve QR tarama için partners / dashboard kanallarını kullanın. Acil giriş günü sorunlarında etkinlik sayfasındaki organizatör bilgisini kontrol edin.",
        ],
      },
    ],
  },
];

export function getLegalPage(slug: string): LegalPage | undefined {
  return LEGAL_PAGES.find((page) => page.slug === slug);
}

export const FOOTER_LINK_COLUMNS: {
  title: string;
  links: { href: string; label: string }[];
}[] = [
  {
    title: "Kurumsal",
    links: [
      { href: "/legal/hakkimizda", label: "Hakkımızda" },
      { href: "/legal/cerez-politikasi", label: "Çerez Politikası" },
      { href: "/legal/acik-riza-beyani", label: "Açık Rıza Beyanı" },
      {
        href: "/legal/ticari-elektronik-ileti",
        label: "Ticari Elektronik İleti Bilgilendirme Metni",
      },
      { href: "/iletisim", label: "İletişim" },
      { href: "/legal/destek", label: "Destek" },
    ],
  },
  {
    title: "Yasal",
    links: [
      { href: "/legal/gizlilik", label: "Gizlilik" },
      { href: "/legal/kullanim-kosullari", label: "Kullanım Koşulları" },
      { href: "/partners", label: "Biletrio Panel" },
      { href: "/legal/iade-garantisi", label: "İade Garantisi Hizmet Koşulları" },
      { href: "/legal/cerez-politikasi", label: "Çerez Politikası" },
      { href: "/cerez-tercihleri", label: "Çerez Tercihleri" },
    ],
  },
  {
    title: "Yardım",
    links: [
      { href: "/legal/kullanici-sozlesmesi", label: "Kullanıcı Sözleşmesi" },
      {
        href: "/legal/kisisel-verilerin-korunmasi",
        label: "Kişisel Verilerin Korunması",
      },
      { href: "/legal/uyelik-sozlesmesi", label: "Üyelik Sözleşmesi" },
      { href: "/sss", label: "Sıkça Sorulan Sorular" },
      { href: "/blog", label: "Blog" },
    ],
  },
];
