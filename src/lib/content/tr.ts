import type { SiteCopy } from "@/lib/site";

export const trCopy: SiteCopy = {
  accessibility: {
    skipToContent: "İçeriğe geç",
  },
  meta: {
    title: "Binanız için sismik izleme cihazı",
    description:
      "SismoSmart, sarsıntı sırasında bina hareketini kaydetmek ve nitelikli mühendislerin olay sonrası incelemesine veri sağlamak için geliştirilen lansman öncesi bir sismik izleme cihazıdır.",
  },
  navigation: {
    eyebrow: "Bina için sismik izleme",
    primaryCta: "Pilot başvurusu",
    links: [
      { label: "Teknoloji", href: "/technology" },
      { label: "Ürün", href: "/product" },
      { label: "Pilot", href: "/pilot-program" },
      { label: "SSS", href: "/faq" },
    ],
  },
  hero: {
    badge: "Erken aşama donanım girişimi",
    title: "Depremde binanızın nasıl hareket ettiğini ölçen bir cihaz geliştiriyoruz.",
    description:
      "SismoSmart, binaya sabitlenerek sarsıntı sırasında hareketi kaydetmek üzere geliştirdiğimiz bir cihaz. Amacımız, depremden sonra mühendislerin inceleyebileceği ölçüm verisi sunmak. Ürün henüz pilot aşamasında; algılama, bağlantı ve bildirim özelliklerini sahada doğrulamamız gerekiyor.",
    primaryCta: "Pilot için başvur",
    secondaryCta: "Yatırımcı bilgi notu",
    tertiaryCta: "Teknolojiye bak",
    primaryHref: "/pilot-program",
    secondaryHref: "/investors",
    tertiaryHref: "/technology",
    stats: [
      { label: "Montaj", value: "Duvara sabit" },
      { label: "Algılama", value: "Cihaz üzerinde" },
      { label: "Örnekleme hedefi", value: "250 Hz, 3 eksen" },
      { label: "Güç hedefi", value: "24 saat batarya" },
    ],
    deviceEyebrow: "SismoSmart cihazı",
    deviceTitle: "Planlanan 100 × 100 mm boyutunda, duvara monte edilen ve prizden beslenen cihaz",
    deviceDescription: "Tasarım, duvara montajı, prizden beslemeyi, uygulamayla eşleştirmeyi ve internete Ethernet ya da Wi-Fi ile bağlanmayı hedefler. Bağımsız titreşim kaydı ve aşağıdaki özellikler henüz pilotlarda doğrulanmalı.",
    deviceSpecs: [
      "3 eksende hareket ölçümü",
      "İnternet olmadan da çalan siren",
      "En az 120 gün sürekli kayıt hedefi",
      "Cihaz verisinin şifrelenmesi",
    ],
    meterTopLabel: "Algılama",
    meterTopValue: "Doğrulama bekliyor",
    meterBottomLabel: "Veri",
    meterBottomValue: "Şifreleme planlı",
    imageAlt: "SismoSmart sismik izleme cihazı, durum LED'i ile",
  },
  trust: {
    eyebrow: "Konumlandırma",
    title: "Bu cihazın yapamadığı şeyler de var.",
    description:
      "Binanın nasıl hareket ettiğini ölçmek, uzman incelemesine yardımcı olabilir; binanın güvenli olup olmadığını tek başına göstermez. SismoSmart resmî bir deprem uyarı sistemi değil. Biz, mühendislerin değerlendirebileceği hareket kayıtları oluşturmaya odaklanıyoruz.",
    items: [
      { label: "Aşama", value: "Pilot" },
      { label: "Ana iş", value: "Hareket kaydı" },
      { label: "Yapısal karar", value: "Mühendiste" },
    ],
  },
  howItWorks: {
    eyebrow: "Nasıl çalışır",
    title: "Kurulum ve olay kaydı nasıl planlanıyor?",
    description:
      "Pilot kalibrasyonunda binanın olağan titreşim profilini öğrenmeyi ve gündelik gürültüden farklı hareketleri ayırmayı deniyoruz. Saha doğrulaması bitene kadar yanlış ya da kaçırılmış algılama olabilir.",
    steps: [
      {
        title: "Cihazı duvara takın",
        description:
          "Cihazın ölçüme uygun, sabit bir noktaya yerleştirilmesini planlıyoruz. Montaj yöntemi ve yerleşim, pilotta bina koşullarına göre belirlenecek.",
      },
      {
        title: "Uygulamaya bağlayın",
        description:
          "Eşleme Bluetooth üzerinden yapılacak. Cihazı internete Ethernet kablosuyla, kablo yoksa Wi-Fi ile bağlanacak şekilde tasarlıyoruz. Uygulama akışını ve bağlantı güvenilirliğini pilot çalışmalarıyla doğrulamamız gerekiyor.",
      },
      {
        title: "Binayı tanır",
        description:
          "Pilot kalibrasyonunda trafik ve rüzgâr gibi gündelik titreşimlerden bir referans çizgisi çıkarmayı deniyoruz. Yöntemi saha verisiyle doğrulanana kadar güvenilir diye sunmuyoruz.",
      },
      {
        title: "Sarsıntıda haber verir",
        description:
          "Sarsıntı belirlenen eşiği aşınca cihazın kendi sirenini çalmasını, bağlantı varsa telefona bildirim göndermesini hedefliyoruz. Sirenin gecikmesi ve yanlış alarmlar laboratuvar ve saha denemelerinde ölçülecek.",
      },
      {
        title: "Olayı kaydeder",
        description:
          "Cihazın içindeki karta en az 120 gün sürekli kayıt yazmayı hedefliyoruz. Olay kayıtları önce cihazda saklanacak, bağlantı olunca buluta aktarılacak. Bu akışın tamamını pilotta denemeden çalışan bir özellik olarak sunmuyoruz.",
      },
      {
        title: "Birden fazla cihaz",
        description:
          "Birden fazla cihazın, katlar arası göreli hareket ve olay eşleştirmesi için ek kanıt sağlayıp sağlamadığını test ediyoruz. Doğruluk ve yanlış alarma etkisi için pilot verisi gerekiyor.",
      },
    ],
  },
  features: {
    eyebrow: "Ne yapar",
    title: "SismoSmart için geliştirdiğimiz özellikler",
    description:
      "Önceliğimiz, sarsıntı sırasında bina hareketini ölçmek ve kaydetmek. Bildirim, uzun dönem izleme ve raporlama gibi özelliklerin kapsamı pilot çalışmalarında belirlenecek.",
    items: [
      {
        accent: "01",
        title: "Sarsıntı algılama",
        description:
          "Şu anki tasarım ADXL355 sınıfı bir MEMS sensörü ve üç eksende 250 Hz örnekleme kullanmayı hedefliyor. Algılama ve performans için tezgâh ve pilot kanıtı gerekiyor.",
      },
      {
        accent: "02",
        title: "Siren ve uygulama bildirimleri",
        description:
          "Sirenin, eşik aşıldıktan sonra en geç 1 saniyede çalmasını hedefliyoruz. Siren internete ya da telefona bağlı olmayacak, bildirim içinse bağlantı gerekecek. SismoSmart acil durum servisi veya resmî uyarı sistemi değildir; resmî uyarıları ve acil durum talimatlarını izleyin.",
      },
      {
        accent: "03",
        title: "Bina titreşimlerinin takibi",
        description:
          "Ölçülen titreşim özelliklerindeki değişim zaman içinde mühendise ek kanıt sağlayabilir. Bu bir teşhis değildir ve binanın güvenli olup olmadığını belirlemez.",
      },
      {
        accent: "04",
        title: "Olay sonrası rapor",
        description:
          "Planlanan olay sonrası rapor, ölçülen hareketi nitelikli bir inceleme için özetlemeyi amaçlıyor. Raporun içeriği ve yorumu pilotta doğrulanacak.",
      },
      {
        accent: "05",
        title: "Ortam koşullarının ölçümü",
        description:
          "Ortam ölçümü, mevsim etkilerini diğer değişimlerden ayırmaya yardım etmek için tasarlanıyor. Tek başına hasar tespiti yapmaz.",
      },
      {
        accent: "06",
        title: "Birden fazla cihazdan veri",
        description:
          "Birden fazla cihazı birbiriyle eşleştirmek bir tasarım hedefi. Doğrulama süresine ve yanlış alarma etkisi henüz pilot kanıtıyla gösterilmedi.",
      },
    ],
  },
  demo: {
    eyebrow: "Veri akışı",
    title: "Cihazdan telefona planlanan veri akışı",
    description: "Yerel ölçüm ve bağlantı olduğunda güvenli veri aktarımı tasarım hedefleridir. Cihaz güvenliği, raporlama ve uzun dönem eğilim ekranları henüz pilotlarda doğrulanmalı.",
    previewLabel: "Bina kaydı",
    networkLabel: "Mahalle ağı",
    sensorLabel: "Cihaz",
    sensorValue: "Örnek gösterim",
    eventLabel: "Son olay",
    eventValue: "Örnek olay kaydı",
    bullets: [
      "Şu anki tasarım ADXL355 sınıfı bir sensör, üç eksende 250 Hz örnekleme ve belgelenmiş bir gürültü hedefi içeriyor; nihai performans için dondurulmuş malzeme listesi (BOM) ve tezgâh ölçümü gerekiyor.",
      "Gerekebilecek kişisel bilgiler dahil, cihaz verisine erişim ve verinin işlenmesine ilişkin gereklilikler henüz kesinleşmedi; pilot veri toplama başlamadan önce tanımlanmalı.",
      "Tasarım, güvenlik kararları için değil, yetkin mühendislerin incelemesi için hareket kayıtları sağlamayı hedefler.",
    ],
    cta: "Teknolojiye bak",
    ctaHref: "/technology",
  },
  proof: {
    eyebrow: "Pilot yolu",
    title: "Önce az sayıda gerçek binada denemek istiyoruz.",
    description:
      "Ürünü büyütmeden önce sahada görmek istiyoruz. İlk pilotlardan gelecek geri bildirim, cihazın son halini belirleyecek. Şimdilik üç grupla konuşuyoruz.",
    cards: [
      {
        title: "Apartmanlar",
        description:
          "Pilot cihaz sayısı, süre, mülkiyet ve ticari koşullar her saha için ayrıca belirlenir. Bu sayfa ücretsiz donanım veya sabit pilot süresi taahhüt etmez.",
        highlight: "Pilot koşulları görüşülür",
      },
      {
        title: "Kampüsler ve fabrikalar",
        description:
          "Birden fazla binada sabit ölçümün nasıl işleyeceğini pilotta değerlendirmek istiyoruz. Merkezi panel ve bina başına cihaz sayısı henüz kesinleşmedi.",
        highlight: "Kurumsal",
      },
      {
        title: "Üniversite ortaklıkları",
        description:
          "Araştırma erişimi için açık pilot koşulları, gizlilik kontrolleri ve ayrı veri paylaşım anlaşması gerekir. Bu, varsayılan veri akışı değildir.",
        highlight: "Akademik işbirliği",
      },
    ],
  },
  faq: {
    eyebrow: "SSS",
    title: "Sık sorulanlar",
    description:
      "Sorunuz burada yoksa info@sismosmart.com adresine yazın, yanıtlarız. Tüm sorular SSS sayfasında.",
    items: [
      {
        title: "Bu cihaz beni depremden önce uyarır mı?",
        description:
          "Hayır. SismoSmart bir deprem erken uyarı servisi değildir ve önceden uyarı sözü vermez. Sireni, ancak sarsıntı cihaza ulaşıp eşiği aştıktan sonra çalacak şekilde tasarlıyoruz. Acil uyarılar için resmî kaynakları izleyin.",
      },
      {
        title: "Google'ın deprem uyarısından farkı ne?",
        description:
          "Google'ın Android Deprem Uyarı Sistemi, telefonlardaki ivmeölçerlerden gelen bilgileri birlikte değerlendirerek depremi algılamaya ve kullanıcılara uyarı göndermeye çalışır. SismoSmart'ın hedefi ise tek bir binanın sabit bir noktasında hareket kaydı oluşturmak. İki sistem farklı ihtiyaçlara yanıt verir.",
      },
      {
        title: "Tek cihaz binamın güvenli olduğunu söyleyebilir mi?",
        description:
          "Söyleyemez. Bir binanın güvenli olup olmadığına mühendis karar verir. Cihaz, mühendisin dayanabileceği somut bir veri bırakır.",
      },
      {
        title: "Kurulumu zor mu?",
        description:
          "Kolay kurulum hedefliyoruz. Pilot sırasında cihazın nereye ve nasıl sabitleneceği, elektrik ve ağ koşullarıyla birlikte belirlenecek. Nihai kurulum talimatları henüz kesinleşmedi.",
      },
      {
        title: "Elektrik veya internet kesilirse ne olur?",
        description:
          "Elektrik kesildiğinde cihazın bataryayla 24 saat çalışıp kayda devam etmesini, internet kesildiğinde kayıtları cihazda saklamasını hedefliyoruz. Gerçek batarya süresi ve bağlantı geri geldiğinde verinin nasıl aktarılacağı donanım ve pilot testlerinde doğrulanacak.",
      },
      {
        title: "Ne zaman satışa çıkıyor?",
        description:
          "Kesinleşmiş bir genel satış tarihi yok. SismoSmart lansman öncesi aşamada; pilot kanıtı, donanım hazırlığı, sertifikasyon ve üretim takvimi tarihi belirleyecek. Onaylanmış güncellemeler için bültene kaydolabilirsiniz.",
      },
    ],
  },
  newsletter: {
    eyebrow: "Bize ulaşın",
    title: "Lansmandan önce konuşalım.",
    description:
      "Pilot olmak isteyen bir bina yönetimi, yatırımcı ya da kurum temsilcisiyseniz kısaca ne yapmak istediğinizi yazın. Sizi doğru kişiye yönlendirelim.",
    inputLabel: "E-posta",
    placeholder: "ad@kurum.com",
    button: "Gönder",
    consent:
      "SismoSmart lansman, pilot ve yatırımcı duyuruları için e-posta almayı kabul ediyorum.",
    note: "E-posta adresinizi yalnızca bu amaçla kullanırız.",
    loading: "Gönderiliyor...",
    success: "Mesajınız bize ulaştı. En kısa sürede dönüş yapacağız.",
    error: "Bir sorun oluştu. Lütfen tekrar deneyin.",
    missingEndpoint:
      "Form henüz bağlanmadı. info@sismosmart.com adresine doğrudan yazabilirsiniz.",
    rateLimited:
      "Çok fazla deneme yaptınız. Lütfen birkaç dakika sonra tekrar deneyin.",
  },
  footer: {
    legal: "SismoSmart. Tüm hakları saklıdır.",
  },
};
