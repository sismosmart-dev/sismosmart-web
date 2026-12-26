import { makeExtraPages } from "@/lib/page-content/extra-pages/shared";

export const trExtraPages = makeExtraPages({
  technology: {
    eyebrow: "Teknoloji",
    metaTitle: "Bina Hareketi için MEMS Sensörler | SismoSmart",
    metaDescription:
      "MEMS algılama, olay tamponlama ve bina hareketi analizine ilişkin lansman öncesi teknik özet; algılama ve performans pilotta doğrulanacak.",
    title: "MEMS sensörler bina hareketini nasıl ölçer?",
    description:
      "Cihazın hareketi nasıl ölçmesini, olay kayıtlarını nasıl tutmasını ve mühendislik incelemesine nasıl veri sunmasını planladığımızı açıklıyoruz. Sensör performansı ve algoritma sonuçları pilot çalışmalarıyla doğrulanacak.",
    sections: [
      ["MEMS ivmeölçer", "Mevcut tasarım ADXL355 sınıfı MEMS sensörü, üç eksende 250 Hz örnekleme ve belgelenmiş bir gürültü hedefi öngörüyor. Nihai sensör seçimi ve performans iddiaları için dondurulmuş malzeme listesi (BOM) ve tezgâh kanıtı gerekir."],
      ["STA/LTA algılama", "STA/LTA, kısa ve uzun zaman pencerelerindeki sinyal düzeylerini karşılaştırarak olası hareket olaylarını işaretleyen yöntemlerden biridir. SismoSmart'ın tasarımında bu yaklaşımı değerlendiriyoruz. Kullanılacak pencere uzunlukları, eşikler ve yanlış ya da kaçırılmış algılama oranları pilot verileriyle doğrulanmadan kesinleşmeyecek."],
      ["Siren", "Sarsıntı eşiği aştıktan sonra en geç 1 saniyede çalan, internet ya da telefon gerektirmeyen bir siren hedefliyoruz. Ses hedefi 3 metrede en az 85 dB(A). Siren sarsıntı başladıktan sonra çalar, deprem erken uyarısı değildir. Gecikme, ses düzeyi ve yanlış alarm oranı henüz ölçülmedi."],
      ["Cihazda sürekli kayıt", "Cihazın içindeki 32 GB karta, saniyede 250 örnekle en az 120 gün kesintisiz kayıt yazmayı hedefliyoruz. Kart dolunca en eski sürekli kayıt silinecek, olay kayıtları ayrı ve korunan bir alanda kalacak. Bağlantı koparsa olaylar sıraya alınıp bağlantı gelince gönderilecek. Kapasite, elektrik kesintisi ve aktarım denemeleri henüz yapılmadı."],
      ["Bulut doğrulama", "Birden fazla cihazı eşleştirmek henüz bir hedef. Tetikleme penceresi, doğrulama kuralı ve yanlış alarma etkisi etiketli pilot verisiyle gösterilmeden doğrulanmış davranış olarak sunulmaz."],
      ["Yapı sağlığı takibi", "Ölçülen titreşim özelliklerindeki değişiklik zaman içinde mühendise ek kanıt sağlayabilir. Yöntem doğrulama aşamasındadır; hasar teşhisi yapmaz ve binanın güvenli olup olmadığını belirlemez."],
      ["Mühendis tarafındaki rapor", "Planlanan rapor ölçülen hareketi standart mühendislik büyüklükleriyle özetleyebilir. Kesin alanlar, belirsizlik sınırları ve yorumlama akışı pilot doğrulaması ve nitelikli inceleme sonrasında netleşecek."],
      ["Bağlantı", "Mevcut tasarım Ethernet ve Wi-Fi'yi birlikte hedefliyor: cihaz kablo takılıysa Ethernet, değilse Wi-Fi kullanacak. İlk kurulum telefondan Bluetooth ile yapılacak. Hücresel veya LoRa bağlantısı yol haritasındadır ve devrede bir özellik olarak sunulmaz."],
      ["Güç", "Mevcut donanım tasarımı USB-C güç ve elektrik kesintisinde cihazı 24 saat çalıştıracak bir batarya hedefliyor. Gerçek çalışma süresi ve kesinti sırasındaki olay aktarımı tezgâh ve pilot doğrulaması gerektirir."],
      ["Sertifika", "Sertifikasyon planlanıyor, tamamlanmış değil. CE/RED, BTK, RoHS, WEEE, FCC veya başka bir onay yalnızca ilgili model ve pazar için belge oluştuğunda yayımlanacaktır."],
    ],
  },
  pilotProgram: {
    eyebrow: "Pilot program",
    metaTitle: "Pilot programı başvurusu",
    metaDescription:
      "Apartman, kampüs, fabrika ve araştırma binaları için pilot başvurusu. Kapsam, cihaz sayısı, süre ve ticari koşullar her saha için ayrıca belirlenir.",
    title: "Cihazı önce sizin binanızda görmek istiyoruz.",
    description:
      "Ürünü geniş kullanıma açmadan önce farklı binalarda denemek istiyoruz. Apartman, kampüs, fabrika ve araştırma kurumlarının başvurularını değerlendiriyoruz. Pilot kapsamını, cihaz sayısını ve veri kullanım koşullarını birlikte netleştireceğiz.",
    sections: [
      ["Apartmanlar", "Pilot için tek bir ölçüm noktasıyla başlayabilir, binaya ve ölçüm amacına göre farklı katlarda ek cihazları değerlendirebiliriz. Yerleşim ve kurulum koşullarını bina yönetimiyle birlikte belirlemeyi planlıyoruz."],
      ["Kampüsler ve fabrikalar", "Birden fazla binada sabit ölçümün nasıl işleyeceğini sınamak istiyoruz. Merkezi panel, ağ bağlantısı ve bina başına cihaz sayısı pilot kapsamında değerlendirilecek."],
      ["Belediye pilotları", "Mahalle ölçeğinde bina hareketi ölçümlerinin hangi soruları yanıtlayabileceğini araştırmak istiyoruz. Veri erişimi, konum hassasiyeti ve anonimleştirme koşulları herhangi bir saha çalışmasından önce belirlenecek."],
      ["Araştırma partnerleri", "Üniversitelerin deprem mühendisliği bölümleri. Ham verinin akademik analize açılması, geri bildirim ve ortak yayın imkânı karşılığında düşünülüyor; bunun için gizlilik ve veri paylaşım anlaşması gerekir. Bu akış henüz yok."],
      ["Size sunduklarımız", "Pilot kapsamı saha bazında belirlenir. Cihaz sayısı, süre, mülkiyet, destek ve ticari koşullar bu halka açık sayfada vaat edilmez; pilot anlaşmasında netleştirilir."],
      ["Sizden beklediklerimiz", "Kurulum ve gerekli izinler için bina yönetimiyle koordinasyon bekliyoruz. Pilot süresince kısa geri bildirim görüşmeleri ve yaşanabilecek olaylara ilişkin gözlemler yararlı olacaktır. Vaka çalışması veya veri paylaşımı ancak ayrıca anlaşılırsa yapılır."],
      ["Başvurudan kuruluma", "Başvurular bina, erişim, ağ, gizlilik ve güvenlik koşullarıyla birlikte değerlendirilir. Takvim, anlaşma uzunluğu, sevkiyat ve kurulum adımları seçilen pilota göre doğrudan teyit edilir."],
    ],
  },
  investors: {
    eyebrow: "Yatırımcılar",
    metaTitle: "Yatırımcılar: SismoSmart tohum turu bilgi notu",
    metaDescription:
      "Lansman öncesi niteliksel yatırımcı özeti. Finansman, fiyatlama, yol haritası ve ticari varsayımların güncel hali değişebildiği için doğrudan görüşmede paylaşılır.",
    title: "Depremden sonra binanın hareketine ilişkin veri çoğu zaman eksik.",
    description:
      "Büyük depremlerden sonra yapı incelemeleri zaman alabilir. Bu süreçte bina sakinlerinin ve işletmelerin güvenilir bilgiye ihtiyacı var. SismoSmart, sabit ölçüm kayıtlarının uzman incelemesine ve önceliklendirmeye nasıl katkı sağlayabileceğini araştırıyor.",
    sections: [
      ["Problem", "Büyük depremler mühendis incelemelerinde yığılma yaratabilir. SismoSmart, sabit bina hareketi verisinin önceliklendirme için mühendise ek kanıt sağlayıp sağlayamayacağını araştırır; incelemenin yerini almaz ve güvenlik kararı vermez."],
      ["Neden şimdi", "Güncel MEMS sensörler ve bağlantılı gömülü donanım, daha düşük maliyetli sabit ölçümü geçmişe göre daha uygulanabilir kılıyor. Bileşen ekonomisi ve nihai donanım performansı tasarım dondurulana kadar varsayımdır."],
      ["Pazar", "İlk ticari odak Türkiye'dir. Sonraki pazarlar doğrulanmış talep, sertifikasyon, üretim ve yerel ortaklara bağlıdır; bu sayfa denetlenmemiş bir pazar büyüklüğünü güncel gerçek olarak yayımlamaz."],
      ["Ürün", "Donanım sürümleri, fiyatlama, abonelik ve birim ekonomi halen planlama varsayımlarıdır. Güncel ticari koşullar ve mali model, eski bir halka açık rakama sabitlenmek yerine nitelikli yatırımcılarla doğrudan paylaşılır."],
      ["Ekip", "Proje ürün/yazılım çalışmasını inşaat ve deprem mühendisliği girdisiyle birleştiriyor. Ekip yapısı ve danışmanlık ilişkileri değişebilir; güncel inceleme materyali yatırımcı görüşmesinde paylaşılır."],
      ["Rekabet", "İlgili alan resmî uyarı sistemlerini, telefon tabanlı uyarıları, profesyonel ölçüm cihazlarını ve diğer izleme ürünlerini kapsıyor. SismoSmart'ın hipotezi sabit bina ölçümü ve olay sonrası kanıt üretmek; farklılaşma hâlâ pazar ve pilot doğrulaması gerektiriyor."],
      ["Yol haritası", "Aktif sıra pilot doğrulaması, donanım/yazılım iyileştirmesi, kanıt incelemesi, sertifikasyon ve üretim hazırlığıdır. Lansman ancak bu kapılar karşılandığında gelir; bu sayfadaki hiçbir çeyrek teslim taahhüdü değildir."],
      ["Tohum turu", "Finansman miktarı, nakit ömrü, dağılım ve hibe/kredi varsayımları tarihli planlama girdileridir. Güncel yatırım şartları doğrudan paylaşılır; eski halka açık rakamlardan çıkarım yapılmamalıdır."],
      ["Aradığımız yatırımcılar", "Donanım girişimi görmüş melek yatırımcılar ve tohum aşaması fonları. Türkiye'de regülasyon, üretim ve sigorta ağına erişimi olan ortaklar bizim için hızlı paradan daha değerli. Ayrıntılı teknik dokümanı ve mali modeli gizlilik anlaşması altında paylaşıyoruz."],
    ],
  },
  faq: {
    eyebrow: "SSS",
    metaTitle: "Sık sorulan sorular",
    metaDescription:
      "Deprem uyarısı, bina güvenliği, veri, gizlilik, kurulum ve lansman takvimi hakkında doğrudan cevaplar.",
    title: "Sık sorulan sorular",
    description:
      "Deprem ürünleri kolayca fazla iddia eder. Biz cihazın sınırlarını görünür tutmaya çalışıyoruz. Cevabını burada bulamadığınız bir soru varsa info@sismosmart.com adresine yazın.",
    sections: [
      ["Bu cihaz beni depremden önce uyarır mı?", "Hayır. SismoSmart bir deprem erken uyarı servisi değildir ve önceden uyarı sözü vermez. Sireni, ancak sarsıntı cihaza ulaşıp eşiği aştıktan sonra çalacak şekilde tasarlıyoruz. Acil uyarılar için resmî kaynakları izleyin."],
      ["Tek cihaz binamın güvenli olduğunu söyleyebilir mi?", "Söyleyemez. Bir binanın güvenli olup olmadığına mühendis karar verir. Cihaz, mühendisin dayanabileceği somut bir veri bırakır."],
      ["Hangi verileri topluyorsunuz?", "Şu anda web sitesinde iletişim ve başvuru formlarında verdiğiniz bilgileri, bülten e-postalarını ve çerez tercihlerini, yalnızca kabul ederseniz de analitik verilerini işliyoruz. Araçlar ve sağlayıcılar gizlilik politikasında yazıyor. Planlanan pilot cihaz verisi hareket ve ortam ölçümlerini içerebilir; kesin kapsam ve saklama koşulları veri toplamadan önce açıklanacak."],
      ["Kesin konumum ortaya çıkıyor mu?", "Şu anda web sitesi üzerinden cihaz konumu toplamıyoruz. Gelecekteki pilotlarda konum bilgisinin gerekli olup olmadığı, hassasiyeti ve paylaşım koşulları veri toplamadan önce açıkça belirtilecek."],
      ["Araştırmacılar verilerime erişebilir mi?", "Yalnızca veri anonimleştirildiğinde ve sizinle ayrıca anlaştığımızda. Şu anda böyle bir akış yok, yol haritasında duruyor."],
      ["Google'ın deprem uyarısından farkı ne?", "Google'ın Android Deprem Uyarı Sistemi, çok sayıda telefondaki ivmeölçer verisini kullanarak depremleri algılamaya ve uyarı göndermeye çalışır. SismoSmart ise bir binanın sabit noktasında hareket kaydı oluşturmayı hedefliyor. Biri bölgesel algılama ve uyarıya, diğeri bina özelindeki ölçüme odaklanır."],
      ["İnternet kesilince çalışmaya devam eder mi?", "Sireni ve kaydı internete ihtiyaç duymayacak şekilde tasarlıyoruz. Kesintide kaydın cihazdaki kartta sürmesini, eksik olayların bağlantı gelince gönderilmesini hedefliyoruz. Bu davranış pilotta doğrulanacak."],
      ["Elektrik kesilince?", "Cihazın bataryasıyla 24 saat çalışmasını ve kayda devam etmesini hedefliyoruz. Bu süre henüz ölçülmedi, tezgâh ve pilot testleriyle doğrulanacak. İnternet de kesilirse kayıtlar bağlantı geri gelene kadar gönderilemez."],
      ["Kurulumu zor mu?", "Kurulumun kolay olmasını hedefliyoruz. Pilot cihazın nasıl sabitleneceği, elektrik ve ağ koşullarıyla birlikte belirlenecek. Nihai montaj ve eşleme yönergeleri doğrulama sonrasında kesinleşecek."],
      ["Bir binada kaç tane olmalı?", "Doğrulanmış evrensel bir cihaz sayısı yoktur. Pilot yerleşimi binaya, ölçüm amacına ve mühendislik incelemesine bağlıdır; çoklu cihaz düzeni saha bazında değerlendirilir."],
      ["PGA, PGV, MMI ne demek?", "PGA, PGV ve Modified Mercalli şiddeti standart deprem mühendisliği kavramlarıdır. Gelecekteki bir SismoSmart raporu ölçülen veya türetilen büyüklükleri ancak hesap yöntemi ve belirsizlik doğrulandıktan sonra kullanabilir."],
      ["Doğal frekans ne anlatır?", "Bir binanın doğal frekanslar dahil ölçülebilir titreşim özellikleri vardır. Değişimler mühendise ek kanıt sağlayabilir; tek başına hasar veya güvenlik sonucu değildir."],
      ["Cihaz hangi yöne bakmalı?", "Sensörün yönü ölçülen eksenlerin doğru yorumlanması için önemlidir. Nihai montaj yönü ve yerleşim talimatları, pilot cihazın donanımı ve ölçüm amacı doğrulandıktan sonra belirlenecek."],
      ["Cihaz konuşma kaydı yapıyor mu?", "SismoSmart'ın hedefi bina hareketini ivmeölçerle kaydetmek; ses veya konuşma kaydı yapmak değil. Nihai cihaz bileşenleri pilot donanım doğrulamasıyla kesinleşecek."],
      ["Verilerim Türkiye dışına gidiyor mu?", "Pilot veri yerleşimi henüz kesinleşmedi. Cihaz verisi toplanmadan önce her pilot sözleşmesinde işleme konumları, aktarımlar, saklama süresi ve hukuki dayanak açıkça belirtilecek."],
      ["Ne zaman satışa çıkıyor?", "Kesinleşmiş bir genel satış tarihi yok. SismoSmart lansman öncesi aşamada; pilot kanıtı, donanım hazırlığı, sertifikasyon ve üretim takvimi tarihi belirleyecek."],
    ],
  },
  security: {
    eyebrow: "Güvenlik",
    metaTitle: "Güvenlik",
    metaDescription:
      "Web sitesi güvenliği, çerez onayı, cihaz verisi, şifreli aktarım ve pilot aşamasındaki gizlilik yaklaşımımız.",
    title: "Gerekmeyen veriyi hiç toplamamak en iyi koruma.",
    description:
      "Temel kuralımız bu. Şu anda yayında olan tek şey web sitesi, ama cihaz tarafında da aynı kuralla ilerliyoruz.",
    sections: [
      ["Varsayılan olarak az veri", "Canlı web sitesi şu anda yalnızca Gizlilik sayfasında açıklanan verileri toplar. Gelecekteki cihaz telemetrisi ürün ve politika tasarım alanıdır; pilot veri toplamadan önce açıkça belgelenecektir."],
      ["Analitikten önce onay", "Web analitiği yalnızca siz onay verdikten sonra yükleniyor. Bu tercihi alt bilgideki bağlantıdan istediğiniz zaman sıfırlayabilirsiniz."],
      ["Şifreli aktarım", "Web sitesi şu anda HTTPS ve güvenlik başlıkları kullanıyor. Cihaz şifrelemesi ve anahtar yaşam döngüsü, uygulanan protokol incelenip doğrulanana kadar hedef olarak kalıyor."],
      ["Tarayıcıya gizli anahtar gitmez", "Özel anahtarlar ve servis jetonları tarayıcıya inen kodda yer almaz. Korumalı sunucu tarafı yapılandırmasında tutulur."],
      ["Güvenlik açığı bildirimi", "Sitede ya da lansman öncesi materyallerde bir güvenlik sorunu bulursanız info@sismosmart.com adresine yazın. Sorumlu açıklama yapan araştırmacılara teşekkür ederiz."],
      ["Cihaz güvenlik planı", "İmzalı ürün yazılımı, şifreli depolama, cihaza özel anahtarlar ve geri alma destekli güncelleme tasarımı güvenlik hedefleridir. Uygulama ve inceleme kanıtı oluşmadan mevcut kabiliyet olarak yayımlanmaz."],
    ],
  },
});
