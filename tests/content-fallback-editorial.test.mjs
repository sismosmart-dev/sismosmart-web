import assert from "node:assert/strict";
import test from "node:test";
import { getCopy } from "../src/lib/site.ts";
import { getPages } from "../src/lib/pages.ts";

// Reviewed publication baseline: avoid reviving premature setup, location or investor claims during CMS outages.
const reviewed = {
  "en": {
    "setup": "How setup and recording are planned",
    "location": "We do not currently collect device-location data through this website. Any future pilot location data, its precision and sharing rules will be explained before collection.",
    "investor": "Building-motion data is often missing after an earthquake."
  },
  "tr": {
    "setup": "Kurulum ve olay kaydı nasıl planlanıyor?",
    "location": "Şu anda web sitesi üzerinden cihaz konumu toplamıyoruz. Gelecekteki pilotlarda konum bilgisinin gerekli olup olmadığı, hassasiyeti ve paylaşım koşulları veri toplamadan önce açıkça belirtilecek.",
    "investor": "Depremden sonra binanın hareketine ilişkin veri çoğu zaman eksik."
  },
  "es": {
    "setup": "Cómo prevemos la instalación y el registro",
    "location": "Actualmente este sitio web no recoge la ubicación de dispositivos. Si un futuro piloto necesita datos de ubicación, explicaremos su precisión y las condiciones de uso antes de recogerlos.",
    "investor": "Después de un terremoto suele faltar información sobre el movimiento de los edificios."
  },
  "id": {
    "setup": "Rencana pemasangan dan perekaman",
    "location": "Saat ini situs web ini tidak mengumpulkan data lokasi perangkat. Jika pilot mendatang memerlukan informasi lokasi, ketelitian dan aturan pembagiannya akan dijelaskan sebelum pengumpulan.",
    "investor": "Data gerakan bangunan sering tidak tersedia setelah gempa."
  },
  "pt": {
    "setup": "Como planejamos a instalação e o registro",
    "location": "Atualmente este site não coleta a localização de dispositivos. Se um futuro piloto precisar desses dados, explicaremos a precisão e as regras de uso e compartilhamento antes da coleta.",
    "investor": "Depois de um terremoto, muitas vezes faltam dados sobre o movimento dos prédios."
  },
  "it": {
    "setup": "Come prevediamo installazione e registrazione",
    "location": "Attualmente questo sito non raccoglie dati sulla posizione dei dispositivi. Se un futuro pilota ne avrà bisogno, precisione e regole di utilizzo e condivisione saranno spiegate prima della raccolta.",
    "investor": "Dopo un terremoto spesso mancano dati sul movimento degli edifici."
  }
};

for (const [locale, copy] of Object.entries(reviewed)) {
  test("source fallback retains reviewed product-stage and privacy copy: " + locale, () => {
    assert.equal(getCopy(locale).howItWorks.title, copy.setup);
    assert.equal(getPages(locale).faq.sections[3].description, copy.location);
    assert.equal(getPages(locale).investors.title, copy.investor);
  });
}
