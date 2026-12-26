import type { SiteCopy } from "@/lib/site";

export const itCopy: SiteCopy = {
  accessibility: { skipToContent: "Vai al contenuto" },
  meta: {
    title: "Monitoraggio sismico per il tuo edificio",
    description:
      "SismoSmart è un monitor sismico per edifici in fase pre-lancio, progettato per registrare il movimento durante una scossa e fornire dati alla revisione successiva di tecnici qualificati.",
  },
  navigation: {
    eyebrow: "Monitoraggio sismico per edifici",
    primaryCta: "Domanda pilota",
    links: [
      { label: "Tecnologia", href: "/technology" },
      { label: "Prodotto", href: "/product" },
      { label: "Pilota", href: "/pilot-program" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  hero: {
    badge: "Startup hardware in fase iniziale",
    title: "Stiamo sviluppando un dispositivo che misura come si muove il tuo edificio durante un terremoto.",
    description:
      "SismoSmart è un dispositivo a parete in fase pre-lancio, progettato per misurare e registrare il movimento dell'edificio. Rilevamento, notifiche, connettività e prestazioni restano soggetti a validazione pilota.",
    primaryCta: "Candidati al pilota",
    secondaryCta: "Nota per investitori",
    tertiaryCta: "Vedi la tecnologia",
    primaryHref: "/pilot-program",
    secondaryHref: "/investors",
    tertiaryHref: "/technology",
    stats: [
      { label: "Montaggio", value: "Fisso a parete" },
      { label: "Rilevamento", value: "Nel dispositivo" },
      { label: "Target campionamento", value: "250 Hz, 3 assi" },
      { label: "Target energia", value: "24 h a batteria" },
    ],
    deviceEyebrow: "Il dispositivo SismoSmart",
    deviceTitle: "Dispositivo previsto da 100 × 100 mm, montato a parete e alimentato dalla presa",
    deviceDescription: "Il progetto prevede il montaggio a parete, l'alimentazione dalla presa, l'associazione tramite app e la connessione a internet via Ethernet o Wi-Fi. La registrazione autonoma delle vibrazioni e le funzioni seguenti richiedono ancora una validazione pilota.",
    deviceSpecs: ["Misura del movimento su tre assi", "Sirena che funziona senza internet", "Obiettivo: almeno 120 giorni di registrazione continua", "Cifratura dei dati del dispositivo"],
    meterTopLabel: "Rilevamento",
    meterTopValue: "Validazione in corso",
    meterBottomLabel: "Dati",
    meterBottomValue: "Cifratura prevista",
    imageAlt: "Dispositivo SismoSmart di monitoraggio sismico con LED di stato",
  },
  trust: {
    eyebrow: "La nostra posizione",
    title: "Ci sono cose che questo dispositivo non sa fare.",
    description:
      "SismoSmart è ancora in fase pilota. Quello che fa è registrare cosa succede dentro il tuo edificio e trasformarlo in un dato che puoi rivedere dopo. Non gareggiamo con i sistemi ufficiali di allerta né con l'ispezione strutturale che segue il terremoto. Entrambi restano al loro posto. Noi copriamo lo spazio che rimane in mezzo.",
    items: [
      { label: "Fase", value: "Pilota" },
      { label: "Compito", value: "Registrare movimento" },
      { label: "Decisione strutturale", value: "Resta all'ingegnere" },
    ],
  },
  howItWorks: {
    eyebrow: "Come funziona",
    title: "Come prevediamo installazione e registrazione",
    description:
      "La calibrazione pilota mira a imparare il profilo di vibrazione normale dell'edificio e a verificare se i movimenti insoliti possono essere separati dal rumore quotidiano. Restano possibili falsi positivi ed eventi mancati.",
    steps: [
      { title: "Montalo a parete", description: "Prevediamo di montare il dispositivo in un punto interno stabile, scelto in base all'edificio e allo scopo della misura. Posizione e fissaggio saranno definiti durante i piloti." },
      { title: "Abbinalo dall'app", description: "L'abbinamento avverrà via Bluetooth. Progettiamo il dispositivo perché si colleghi con un cavo Ethernet o, senza cavo, tramite Wi-Fi. Il funzionamento dell'app e l'affidabilità della connessione richiedono ancora prove pilota." },
      { title: "Impara l'edificio", description: "La calibrazione pilota mira a costruire una linea di base dalle vibrazioni quotidiane, come traffico e vento. Il metodo ha ancora bisogno di prove sul campo prima di poter essere definito affidabile." },
      { title: "Notifica quando inizia la scossa", description: "Quando la scossa supera una soglia stabilita, il dispositivo dovrebbe far suonare la propria sirena e, se c'è connessione, inviare una notifica al telefono. Il ritardo della sirena e i falsi allarmi saranno misurati con prove di laboratorio e sul campo." },
      { title: "Registra l'evento", description: "Puntiamo a registrare in modo continuo almeno 120 giorni su una scheda all'interno del dispositivo. Gli eventi saranno salvati prima sul dispositivo e caricati nel cloud quando c'è connessione. L'intero percorso va validato in pilota prima di essere trattato come funzione già disponibile." },
      { title: "Più dispositivi, risultati migliori", description: "Più dispositivi possono fornire elementi utili sul movimento relativo tra i piani e sulla correlazione degli eventi. Precisione ed effetto sui falsi allarmi richiedono ancora validazione pilota." },
    ],
  },
  features: {
    eyebrow: "Cosa fa",
    title: "Le funzioni che stiamo sviluppando",
    description:
      "La priorità è registrare come si muove un edificio durante una scossa. Notifiche, monitoraggio nel tempo e report restano funzioni da valutare nei progetti pilota.",
    items: [
      { accent: "01", title: "Rilevamento delle scosse", description: "Il progetto attuale mira a un sensore MEMS classe ADXL355 e campionamento triassiale a 250 Hz. Le affermazioni su rilevamento e prestazioni richiedono prove di banco e pilota." },
      { accent: "02", title: "Sirena e notifiche nell'app", description: "Puntiamo a una sirena che suoni al massimo 1 secondo dopo il superamento della soglia. Non dipenderà da internet né dal telefono, mentre le notifiche richiederanno una connessione. SismoSmart non è un servizio di emergenza né un sistema ufficiale di allerta; segui gli avvisi ufficiali." },
      { accent: "03", title: "Monitoraggio delle vibrazioni dell’edificio", description: "Un cambiamento nelle caratteristiche di vibrazione misurate può fornire ulteriori elementi a un ingegnere. Non è una diagnosi e non determina se un edificio è sicuro." },
      { accent: "04", title: "Report dopo un evento", description: "Il report post-evento previsto mira a riassumere il movimento misurato per una revisione qualificata. Campi del report e interpretazione restano soggetti a validazione pilota." },
      { accent: "05", title: "Misure ambientali", description: "La misurazione ambientale è un obiettivo di progetto per aiutare a distinguere gli effetti stagionali da altri cambiamenti. Da sola non identifica i danni." },
      { accent: "06", title: "Confronto tra dispositivi", description: "La correlazione tra più dispositivi è un obiettivo di progetto. L'effetto su tempi di conferma e falsi allarmi non è ancora dimostrato da evidenza pilota." },
    ],
  },
  demo: {
    eyebrow: "Flusso dati",
    title: "Flusso di dati previsto dal dispositivo al telefono",
    description: "La misura locale e il trasferimento sicuro quando è disponibile una connessione sono obiettivi di progetto. Sicurezza del dispositivo, report e trend a lungo termine richiedono ancora una validazione pilota.",
    previewLabel: "Registro edificio",
    networkLabel: "Rete di quartiere",
    sensorLabel: "Dispositivo",
    sensorValue: "Stato di esempio",
    eventLabel: "Ultimo evento",
    eventValue: "Registrazione di esempio",
    bullets: [
      "Il progetto attuale mira a un sensore classe ADXL355, campionamento triassiale a 250 Hz e un obiettivo di rumore documentato; le prestazioni finali richiedono BOM congelata e prove di banco.",
      "I requisiti di accesso e trattamento dei dati del dispositivo, incluse eventuali informazioni personali necessarie, non sono ancora definitivi e devono essere definiti prima della raccolta dei dati pilota.",
      "Il progetto mira a fornire registrazioni del movimento per la valutazione di ingegneri qualificati, non per decisioni sulla sicurezza.",
    ],
    cta: "Vedi la tecnologia",
    ctaHref: "/technology",
  },
  proof: {
    eyebrow: "Percorso pilota",
    title: "Vogliamo prima provarlo in pochi edifici veri.",
    description:
      "Prima di far crescere il prodotto vogliamo vederlo sul campo. Il feedback dei primi piloti deciderà com'è il dispositivo finito. Per ora parliamo con tre gruppi.",
    cards: [
      { title: "Appartamenti", description: "Numero di dispositivi, durata, proprietà e condizioni commerciali vengono concordati caso per caso. Questa pagina non promette hardware gratuito né una durata fissa.", highlight: "Termini concordati" },
      { title: "Campus e fabbriche", description: "Vogliamo valutare misure fisse in più edifici. La dashboard condivisa e il numero di dispositivi per edificio non sono ancora definiti.", highlight: "Aziendale" },
      { title: "Università", description: "L'accesso alla ricerca richiederebbe termini pilota espliciti, controlli privacy e un accordo separato di condivisione dati. Non è il flusso predefinito.", highlight: "Collaborazione accademica" },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Domande frequenti",
    description: "Se la tua domanda è qui, c'è anche la risposta. Se non c'è, scrivi a info@sismosmart.com e ti rispondiamo. L'elenco completo è nella pagina FAQ.",
    items: [
      { title: "Mi avvisa prima di un terremoto?", description: "No. SismoSmart non è un servizio di allerta precoce e non promette un avviso anticipato. Progettiamo la sirena perché suoni solo dopo che la scossa ha raggiunto il dispositivo e superato una soglia. Per le emergenze segui gli avvisi ufficiali." },
      { title: "Che differenza c'è con gli avvisi di Google?", description: "Il sistema Android di allerta terremoti di Google usa i dati degli accelerometri di molti telefoni per contribuire a rilevare i terremoti e inviare avvisi. SismoSmart punta invece a registrare il movimento in un punto fisso di un edificio specifico. Sono due funzioni diverse." },
      { title: "Un dispositivo può dirmi se il mio edificio è sicuro?", description: "Non può. Chi dichiara un edificio sicuro o non sicuro è un ingegnere, non un apparecchio. Quello che fa il dispositivo è lasciare a quell'ingegnere qualcosa di solido su cui lavorare." },
      { title: "L'installazione è difficile?", description: "Puntiamo a un'installazione semplice. Le istruzioni per fissaggio, alimentazione, connessione e abbinamento saranno definite dopo i test pilota." },
      { title: "Cosa succede se manca corrente o internet?", description: "Progettiamo il dispositivo perché continui a funzionare e a registrare a batteria per 24 ore quando manca la corrente, e perché conservi le registrazioni sul dispositivo quando cade internet. Le 24 ore sono un obiettivo: la durata reale e l'invio al ritorno della connessione saranno confermati con prove hardware e pilota." },
      { title: "Quando arriva sul mercato?", description: "Non c'è una data pubblica definitiva di vendita. SismoSmart resta in pre-lancio; evidenza pilota, maturità hardware, certificazione e produzione determineranno il calendario." },
    ],
  },
  newsletter: {
    eyebrow: "Contattaci",
    title: "Parliamone prima del lancio.",
    description:
      "Se sei un amministratore di condominio che vuole un pilota, un investitore o qualcuno di un'organizzazione partner, raccontaci in breve cosa cerchi. Ti mettiamo in contatto con la persona giusta.",
    inputLabel: "Email",
    placeholder: "tu@azienda.com",
    button: "Invia",
    consent: "Accetto di ricevere email su lancio, pilota e notizie per investitori SismoSmart.",
    note: "Usiamo la tua email solo per questo.",
    loading: "Invio...",
    success: "Il tuo messaggio è arrivato. Ti rispondiamo a breve.",
    error: "Qualcosa non ha funzionato. Riprova.",
    missingEndpoint: "Il form non è ancora collegato. Puoi scrivere a info@sismosmart.com.",
    rateLimited:
      "Troppi tentativi. Riprova tra qualche minuto.",
  },
  footer: {
    legal: "SismoSmart. Tutti i diritti riservati.",
  },
};
