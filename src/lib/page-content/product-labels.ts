import type { Locale } from "@/lib/site";

// Shared product-specific copy for HTML and Markdown.
export const productLabels: Record<
  Locale,
  {
    cloudTitle: string;
    detailDescriptions: [string, string, string, string];
    doesNotClaimTitle: string;
    installationTitle: string;
    measuresTitle: string;
    nonClaims: [string, string, string];
    overviewTitle: string;
    overviewDescription: string;
    pilotTitle: string;
    useCasesEyebrow: string;
    useCasesTitle: string;
    useCasesDescription: string;
    category: string;
    traditional: string;
    mobile: string;
    ctaTitle: string;
    ctaDescription: string;
    guideLinksHeading?: string;
  }
> = {
  tr: {
    cloudTitle: "Bulut ve uygulama",
    detailDescriptions: [
      "Üç eksenli hareket ölçümü, LED durumu, yerel kayıt ve cihaz durumu.",
      "Duvara montaj, eşleştirme ve cihaz durumunu kontrol etme.",
      "Planlanan Ethernet ve Wi-Fi bağlantısı, veri güvenliği, uygulama ekranları ve yazılım güncellemeleri.",
      "Evler, apartmanlar, kampüsler, fabrikalar, belediyeler ve araştırma ekipleri.",
    ],
    doesNotClaimTitle: "Ne iddia etmez",
    installationTitle: "Kurulum",
    measuresTitle: "Ne ölçer",
    nonClaims: [
      "Resmi bir deprem uyarı sistemi değildir.",
      "Tek cihaz bir binaya güvenli veya güvensiz diyemez.",
      "Acil durum talimatlarının veya mühendis incelemesinin yerine geçmez.",
    ],
    overviewTitle: "Cihaz tasarımı",
    overviewDescription:
      "Bunlar pilotlarda doğrulanması gereken tasarım hedefleri.",
    pilotTitle: "Nerede denenebilir",
    useCasesEyebrow: "Kullanım alanları",
    useCasesTitle: "Farklı binalarda pilot kullanım",
    useCasesDescription:
      "Cihaz sayısı ve yerleşimi, binaya ve ölçüm amacına göre pilotta belirlenir.",
    category: "Kategori",
    traditional: "Profesyonel cihaz",
    mobile: "Telefon uygulaması",
    ctaTitle: "Gerçek bir binada denemek ister misiniz?",
    ctaDescription:
      "Bize binayı anlatın. İlk pilotlar için uygun olup olmadığına birlikte bakalım.",
    guideLinksHeading: "Sabit bina sensörü seçimi ve yerleşimi",
  },
  en: {
    cloudTitle: "Cloud and app",
    detailDescriptions: [
      "Three-axis motion measurement, LED status, local recording and device status.",
      "Wall mounting, pairing and device status checks.",
      "Planned Ethernet and Wi-Fi connectivity, data security, app review screens and software updates.",
      "Homes, apartments, campuses, factories, municipalities and research teams.",
    ],
    doesNotClaimTitle: "What it does not claim",
    installationTitle: "Installation",
    measuresTitle: "What it measures",
    nonClaims: [
      "It is not an official earthquake warning system.",
      "One device cannot call a building safe or unsafe.",
      "It does not replace emergency instructions or an engineer's inspection.",
    ],
    overviewTitle: "Device design",
    overviewDescription:
      "These are design targets that still need pilot validation.",
    pilotTitle: "Where it can be tested",
    useCasesEyebrow: "Use cases",
    useCasesTitle: "Pilot use in different buildings",
    useCasesDescription:
      "Device count and placement will be determined in the pilot based on the building and measurement goal.",
    category: "Category",
    traditional: "Professional device",
    mobile: "Phone app",
    ctaTitle: "Want to test it in a real building?",
    ctaDescription:
      "Tell us about the building. We will see if it fits the first pilots.",
    guideLinksHeading: "Choosing and placing a fixed building sensor",
  },
  es: {
    cloudTitle: "Nube y app",
    detailDescriptions: [
      "Movimiento en tres ejes, estado LED, registro local y salud del dispositivo.",
      "Montaje en la pared, emparejamiento y comprobación del estado del dispositivo.",
      "Conectividad Ethernet y Wi-Fi prevista, seguridad de los datos, pantallas de revisión y actualizaciones de software.",
      "Casas, apartamentos, campus, fábricas, municipios y equipos de investigación.",
    ],
    doesNotClaimTitle: "Lo que no afirma",
    installationTitle: "Instalación",
    measuresTitle: "Qué mide",
    nonClaims: [
      "No es un sistema oficial de alerta sísmica.",
      "Un dispositivo no puede declarar un edificio seguro o inseguro.",
      "No sustituye instrucciones de emergencia ni revisión de un ingeniero.",
    ],
    overviewTitle: "Diseño del dispositivo",
    overviewDescription:
      "Son objetivos de diseño pendientes de validación en pilotos.",
    pilotTitle: "Dónde puede probarse",
    useCasesEyebrow: "Casos de uso",
    useCasesTitle: "Uso piloto en distintos edificios",
    useCasesDescription:
      "La cantidad y la ubicación de los dispositivos se definirán en el piloto según el edificio y el objetivo de medición.",
    category: "Categoría",
    traditional: "Dispositivo profesional",
    mobile: "App móvil",
    ctaTitle: "¿Quieres probarlo en un edificio real?",
    ctaDescription:
      "Cuéntanos sobre el edificio. Veremos si encaja con los primeros pilotos.",
  },
  it: {
    cloudTitle: "Cloud e app",
    detailDescriptions: [
      "Movimento su tre assi, stato LED, registrazione locale e salute del dispositivo.",
      "Montaggio a parete, associazione e controllo dello stato del dispositivo.",
      "Connettività Ethernet e Wi-Fi prevista, sicurezza dei dati, schermate di revisione e aggiornamenti software.",
      "Case, appartamenti, campus, fabbriche, comuni e team di ricerca.",
    ],
    doesNotClaimTitle: "Cosa non dichiara",
    installationTitle: "Installazione",
    measuresTitle: "Cosa misura",
    nonClaims: [
      "Non è un sistema ufficiale di allerta terremoto.",
      "Un dispositivo non può dire che un edificio è sicuro o non sicuro.",
      "Non sostituisce istruzioni di emergenza o ispezione di un ingegnere.",
    ],
    overviewTitle: "Progetto del dispositivo",
    overviewDescription:
      "Sono obiettivi di progetto ancora da validare nei progetti pilota.",
    pilotTitle: "Dove si può testare",
    useCasesEyebrow: "Casi d'uso",
    useCasesTitle: "Uso pilota in diversi edifici",
    useCasesDescription:
      "Il numero e la posizione dei dispositivi saranno definiti nel progetto pilota in base all'edificio e all'obiettivo di misura.",
    category: "Categoria",
    traditional: "Dispositivo professionale",
    mobile: "App telefono",
    ctaTitle: "Vuoi provarlo in un edificio reale?",
    ctaDescription:
      "Raccontaci l'edificio. Vedremo se è adatto ai primi piloti.",
  },
  id: {
    cloudTitle: "Cloud dan app",
    detailDescriptions: [
      "Gerakan tiga sumbu, status LED, rekaman lokal, dan kondisi perangkat.",
      "Pemasangan di dinding, penyandingan, dan pemeriksaan status perangkat.",
      "Konektivitas Ethernet dan Wi-Fi yang direncanakan, keamanan data, layar tinjauan app, dan pembaruan software.",
      "Rumah, apartemen, kampus, pabrik, kota, dan tim riset.",
    ],
    doesNotClaimTitle: "Yang tidak diklaim",
    installationTitle: "Pemasangan",
    measuresTitle: "Apa yang diukur",
    nonClaims: [
      "Ini bukan sistem peringatan gempa resmi.",
      "Satu perangkat tidak bisa menyatakan bangunan aman atau tidak aman.",
      "Ini tidak menggantikan instruksi darurat atau inspeksi engineer.",
    ],
    overviewTitle: "Desain perangkat",
    overviewDescription:
      "Ini adalah target desain yang masih perlu divalidasi dalam pilot.",
    pilotTitle: "Tempat uji",
    useCasesEyebrow: "Skenario penggunaan",
    useCasesTitle: "Penggunaan pilot di berbagai bangunan",
    useCasesDescription:
      "Jumlah dan penempatan perangkat akan ditentukan dalam pilot sesuai bangunan dan tujuan pengukuran.",
    category: "Kategori",
    traditional: "Perangkat profesional",
    mobile: "App ponsel",
    ctaTitle: "Ingin mengujinya di bangunan nyata?",
    ctaDescription:
      "Ceritakan bangunannya. Kami akan melihat apakah cocok untuk pilot pertama.",
  },
  pt: {
    cloudTitle: "Cloud e app",
    detailDescriptions: [
      "Movimento em três eixos, estado do LED, registro local e saúde do dispositivo.",
      "Montagem na parede, pareamento e verificação do estado do dispositivo.",
      "Conectividade Ethernet e Wi-Fi planejada, segurança dos dados, telas de revisão e atualizações de software.",
      "Casas, apartamentos, campi, fábricas, municípios e equipes de pesquisa.",
    ],
    doesNotClaimTitle: "O que não afirma",
    installationTitle: "Instalação",
    measuresTitle: "O que mede",
    nonClaims: [
      "Não é um sistema oficial de alerta de terremoto.",
      "Um dispositivo não pode declarar um prédio seguro ou inseguro.",
      "Não substitui instruções de emergência nem inspeção de engenheiro.",
    ],
    overviewTitle: "Projeto do dispositivo",
    overviewDescription:
      "São objetivos de projeto que ainda precisam de validação nos pilotos.",
    pilotTitle: "Onde pode ser testado",
    useCasesEyebrow: "Casos de uso",
    useCasesTitle: "Uso piloto em diferentes prédios",
    useCasesDescription:
      "A quantidade e a posição dos dispositivos serão definidas no piloto conforme o prédio e o objetivo da medição.",
    category: "Categoria",
    traditional: "Dispositivo profissional",
    mobile: "App de celular",
    ctaTitle: "Quer testar em um prédio real?",
    ctaDescription:
      "Conte sobre o prédio. Vamos ver se ele combina com os primeiros pilotos.",
  },
};
