import { makeExtraPages } from "@/lib/page-content/extra-pages/shared";

export const itExtraPages = makeExtraPages({
  technology: {
    eyebrow: "Tecnologia",
    metaTitle: "Tecnologia: come misura SismoSmart",
    metaDescription:
      "Panoramica tecnica pre-lancio su obiettivi di progetto per sensori, registrazione eventi e analisi; rilevamento e prestazioni restano soggetti a validazione pilota.",
    title: "Cosa c'è dentro il dispositivo e come il dato arriva fino a te",
    description:
      "SismoSmart è un sistema di misura in fase pre-lancio. Questa pagina descrive gli obiettivi di progetto attuali per rilevamento, registrazione degli eventi e report, e li distingue dalle funzioni che richiedono ancora evidenza pilota.",
    sections: [
      ["Accelerometro MEMS", "Il progetto attuale mira a un sensore MEMS classe ADXL355, campionamento triassiale a 250 Hz e un obiettivo di rumore documentato. Selezione finale e affermazioni sulle prestazioni richiedono una distinta base (BOM) congelata e prove di banco."],
      ["Rilevamento STA/LTA", "Il metodo STA/LTA confronta i livelli del segnale su intervalli brevi e lunghi per segnalare possibili eventi. Stiamo valutando questo approccio per SismoSmart. Durata degli intervalli, soglie e tassi di falsi rilevamenti o eventi mancati devono essere verificati con dati pilota."],
      ["Sirena", "Puntiamo a una sirena nel dispositivo che suoni al massimo 1 secondo dopo che la scossa supera la soglia, senza bisogno di internet o del telefono. L'obiettivo di volume è di almeno 85 dB(A) a 3 metri. La sirena suona quando la scossa è già iniziata; non è un'allerta sismica precoce. Ritardo, volume e tasso di falsi allarmi non sono ancora stati misurati."],
      ["Registrazione continua sul dispositivo", "Puntiamo a registrare senza interruzioni almeno 120 giorni, a 250 campioni al secondo, su una scheda da 32 GB nel dispositivo. Quando la scheda è piena, i dati continui più vecchi saranno cancellati, mentre gli eventi resteranno in un'area protetta separata. Se la connessione cade, gli eventi saranno messi in coda e inviati al suo ritorno. Le prove di capacità, di blackout e di invio non sono ancora state fatte."],
      ["Conferma cloud", "La correlazione tra più dispositivi è un obiettivo di progetto. Finestra di trigger, regola di conferma ed effetto sui falsi allarmi devono essere dimostrati con dati pilota etichettati."],
      ["Monitoraggio della salute strutturale", "Cambiamenti nelle caratteristiche di vibrazione misurate possono fornire ulteriori elementi a un ingegnere. Il metodo è in validazione e non diagnostica danni né determina la sicurezza dell'edificio."],
      ["Report per l'ingegnere", "Il report pianificato può riassumere il movimento misurato con grandezze standard. Campi, incertezza e interpretazione restano soggetti a validazione pilota e revisione professionale."],
      ["Connettività", "Il progetto attuale punta su Ethernet e Wi-Fi: il dispositivo userà Ethernet quando c'è un cavo collegato e il Wi-Fi quando non c'è. La prima configurazione avverrà dal telefono via Bluetooth. Connettività cellulare o LoRa resta in roadmap e non è presentata come capacità già distribuita."],
      ["Alimentazione", "Il progetto hardware mira ad alimentazione USB-C e a una batteria che tenga in funzione il dispositivo per 24 ore durante un blackout. Durata reale e comportamento di invio durante un blackout richiedono prove di banco e pilota."],
      ["Certificazione", "La certificazione è pianificata, non completata. CE/RED, BTK, RoHS, WEEE, FCC o altre approvazioni saranno dichiarate solo quando esiste documentazione per modello e mercato pertinenti."],
    ],
  },
  pilotProgram: {
    eyebrow: "Programma pilota",
    metaTitle: "Candidatura al programma pilota",
    metaDescription:
      "Candidature pilota per appartamenti, campus, fabbriche ed edifici di ricerca. Ambito, numero di dispositivi, durata e condizioni commerciali vengono concordati caso per caso.",
    title: "Vogliamo vedere il dispositivo prima nel tuo edificio.",
    description:
      "Il prodotto non è ancora in vendita ampia. Quello che cerchiamo in questa fase sono pochi siti seri e persone disposte a dirci cosa non funziona. Se rientri in uno dei quattro gruppi qui sotto, il modulo in fondo è la porta d'ingresso.",
    sections: [
      ["Appartamenti", "Un pilota potrebbe iniziare con un punto di misura e valutare altri piani secondo l'edificio e l'obiettivo. Posizione e installazione sarebbero concordate con l'amministrazione."],
      ["Campus e fabbriche", "Vogliamo provare misure fisse in più edifici. Dashboard condivisa, rete e numero di dispositivi per edificio saranno valutati nel pilota."],
      ["Piloti comunali", "Vogliamo studiare quali informazioni possano offrire le misure dei movimenti degli edifici su scala di quartiere. Raccolta, precisione della posizione, accesso e condivisione dei dati saranno definiti prima delle attività sul campo."],
      ["Partner di ricerca", "Dipartimenti universitari di ingegneria sismica. I dati grezzi potrebbero essere aperti all'analisi accademica in cambio di riscontri e della possibilità di una pubblicazione congiunta, ma solo con un accordo di riservatezza e uno di condivisione dati. Quel flusso non esiste ancora."],
      ["Cosa offriamo", "L'ambito del pilota viene concordato caso per caso. Numero di dispositivi, durata, proprietà, supporto e condizioni commerciali sono definiti nell'accordo e non promessi su questa pagina."],
      ["Cosa chiediamo in cambio", "Chiederemmo di coordinare accesso e installazione con l'amministrazione o il personale dell'edificio. Brevi incontri di riscontro potrebbero aiutare il progetto pilota. Un eventuale caso di studio o scambio di dati richiederebbe un accordo separato."],
      ["Dalla candidatura all'installazione", "Le candidature vengono valutate insieme a edificio, accesso, rete, privacy e sicurezza. Tempi, contratto, spedizione e installazione dipendono dal pilota scelto e vengono confermati direttamente."],
    ],
  },
  investors: {
    eyebrow: "Investitori",
    metaTitle: "Investitori: brief del round pre-seed",
    metaDescription:
      "Panoramica qualitativa per investitori in fase pre-lancio. Finanziamento, prezzi, roadmap e ipotesi commerciali correnti vengono condivisi direttamente perché possono cambiare.",
    title: "Dopo un terremoto spesso mancano dati sul movimento degli edifici.",
    description:
      "Dopo un forte terremoto, le ispezioni degli edifici possono richiedere tempo. Residenti e responsabili hanno bisogno di informazioni affidabili mentre gli esperti valutano le strutture. SismoSmart studia se registrazioni da sensori fissi possano sostenere quelle valutazioni e aiutare a dare priorità alle ispezioni.",
    sections: [
      ["Problema", "I grandi terremoti possono creare arretrati nelle ispezioni. SismoSmart verifica se dati fissi sul movimento dell'edificio possano fornire elementi aggiuntivi per la priorità; non sostituisce l'ispezione né decide la sicurezza."],
      ["Perché ora", "Sensori MEMS moderni e hardware connesso rendono più pratico il monitoraggio fisso a costi inferiori. Economia dei componenti e prestazioni finali restano ipotesi finché il progetto non è congelato."],
      ["Mercato", "Il primo focus commerciale è la Turchia. L'espansione successiva dipende da domanda validata, certificazione, produzione e partner locali; questa pagina non pubblica stime di mercato non revisionate come fatti correnti."],
      ["Prodotto", "Varianti hardware, prezzi, abbonamenti e unit economics restano ipotesi di pianificazione. Termini correnti e modello finanziario sono condivisi direttamente con investitori qualificati."],
      ["Team", "Il progetto combina prodotto/software con contributi di ingegneria civile e sismica. Composizione del team e relazioni di advisory possono cambiare; il materiale di diligence aggiornato viene condiviso direttamente."],
      ["Concorrenza", "Il panorama comprende allerte ufficiali, allerte mobili, strumentazione professionale e altri prodotti di monitoraggio. L'ipotesi SismoSmart è misura fissa dell'edificio ed evidenza post-evento; la differenziazione richiede validazione."],
      ["Roadmap", "La sequenza attiva è validazione pilota, affinamento hardware/software, revisione dell'evidenza, preparazione a certificazione e produzione, e lancio solo quando questi gate sono soddisfatti. Nessun trimestre è una promessa."],
      ["Il round", "Importo del round, autonomia di cassa, allocazione e ipotesi su grant o crediti sono input di pianificazione datati. I termini correnti sono condivisi direttamente e non vanno dedotti da vecchie cifre pubbliche."],
      ["Cosa cerchiamo", "Business angel e fondi in fase iniziale che abbiano già visto una startup hardware. I partner con accesso alla regolamentazione, alla manifattura e alle reti assicurative in Turchia valgono per noi più del denaro veloce. La documentazione tecnica dettagliata e il modello finanziario li condividiamo sotto accordo di riservatezza."],
    ],
  },
  faq: {
    eyebrow: "FAQ",
    metaTitle: "Domande frequenti",
    metaDescription:
      "Risposte dirette su avvisi terremoto, sicurezza dell'edificio, dati, privacy, installazione e tempi di lancio.",
    title: "Domande frequenti",
    description:
      "I prodotti per terremoti rischiano facilmente di promettere troppo. Noi proviamo a tenere ben visibili i limiti del dispositivo. Se non trovi qui la risposta alla tua domanda, scrivi a info@sismosmart.com.",
    sections: [
      ["Questo dispositivo mi avviserà prima del terremoto?", "No. SismoSmart non è un servizio di allerta precoce e non promette un avviso anticipato. Progettiamo la sirena perché suoni solo dopo che la scossa ha raggiunto il dispositivo e superato una soglia. Per le emergenze segui gli avvisi ufficiali."],
      ["Un singolo dispositivo può dirmi se il mio edificio è sicuro?", "Non può. Chi dichiara un edificio sicuro o non sicuro è un ingegnere, non un apparecchio. Quello che fa il dispositivo è lasciare a quell'ingegnere qualcosa di solido su cui lavorare."],
      ["Quali dati raccogliete?", "Sul sito attuale trattiamo i dati inviati nei moduli di contatto e candidatura ai piloti, gli indirizzi email per gli aggiornamenti, le preferenze dei cookie e, solo se accetti, i dati di analisi. L'informativa privacy elenca strumenti e fornitori. I futuri dati pilota potranno includere movimento, condizioni ambientali e stato del dispositivo. Ambito e conservazione saranno spiegati prima della raccolta."],
      ["La mia posizione esatta è esposta?", "Attualmente questo sito non raccoglie dati sulla posizione dei dispositivi. Se un futuro pilota ne avrà bisogno, precisione e regole di utilizzo e condivisione saranno spiegate prima della raccolta."],
      ["I ricercatori possono accedere ai miei dati?", "Solo una volta anonimizzati e solo con un accordo separato con te. Quel flusso non esiste ancora; è in roadmap."],
      ["Che differenza c'è con gli avvisi di Google?", "Il sistema Android di allerta terremoti di Google usa i dati degli accelerometri di molti telefoni per contribuire a rilevare i terremoti e inviare avvisi. SismoSmart punta invece a registrare il movimento in un punto fisso di un edificio specifico. Sono due funzioni diverse."],
      ["Cosa succede quando salta internet?", "Progettiamo il dispositivo perché né la sirena né la registrazione abbiano bisogno di internet. Durante un'interruzione la registrazione dovrebbe continuare sulla scheda nel dispositivo e gli eventi in sospeso dovrebbero essere inviati al ritorno della connessione. Questo comportamento sarà confermato nei progetti pilota."],
      ["E se manca la corrente?", "L'obiettivo è che il dispositivo funzioni 24 ore a batteria e continui a registrare. Questa durata non è ancora stata misurata e sarà confermata con prove di banco e pilota. Se cade anche internet, le registrazioni non possono essere inviate finché non torna la connessione."],
      ["Quanto è difficile installarlo?", "Puntiamo a un'installazione semplice. Le istruzioni per fissaggio, alimentazione, connessione e abbinamento saranno definite dopo i test pilota."],
      ["Quanti dovrebbero esserci in un edificio?", "Non esiste un numero universale validato. Il posizionamento dipende dall'edificio, dall'obiettivo di misura e dalla revisione ingegneristica; le configurazioni multi-dispositivo sono valutate caso per caso."],
      ["Cosa significano PGA, PGV e MMI?", "PGA, PGV e intensità Modified Mercalli sono concetti standard. Un futuro report SismoSmart userà grandezze misurate o derivate solo dopo la validazione del metodo e dell'incertezza."],
      ["Cosa dice la frequenza naturale?", "Un edificio ha caratteristiche di vibrazione misurabili, incluse frequenze naturali. I cambiamenti possono fornire ulteriori elementi a un ingegnere, ma non diagnosticano danni o sicurezza da soli."],
      ["In che direzione deve andare il dispositivo?", "L'orientamento del sensore conta per interpretare correttamente gli assi misurati. Le istruzioni definitive di montaggio saranno stabilite dopo la validazione dell'hardware e del metodo di misura."],
      ["Il dispositivo registra suoni?", "SismoSmart è progettato per misurare il movimento con un accelerometro, non per registrare voci o suoni ambientali. I componenti definitivi saranno confermati durante la validazione dell'hardware."],
      ["I miei dati lasciano la Turchia?", "La residenza dei dati del pilota non è ancora definitiva. Prima della raccolta, ogni accordo indicherà luoghi di trattamento, trasferimenti, conservazione e base giuridica applicabile."],
      ["Quando esce sul mercato?", "Non c'è una data pubblica definitiva di vendita. SismoSmart resta in pre-lancio; evidenza pilota, maturità hardware, certificazione e produzione determineranno il calendario."],
    ],
  },
  security: {
    eyebrow: "Sicurezza",
    metaTitle: "Sicurezza",
    metaDescription:
      "Come gestiamo la sicurezza del sito, il consenso, i dati del dispositivo, il trasporto cifrato e la privacy durante la fase pilota.",
    title: "Il dato che non raccogli è il dato che non puoi perdere.",
    description:
      "È la nostra regola di base. Al momento l'unica cosa online è il sito, ma il lato dispositivo lo stiamo costruendo con la stessa regola.",
    sections: [
      ["Pochi dati per impostazione predefinita", "Il sito live raccoglie attualmente solo i dati descritti nella Privacy. La futura telemetria del dispositivo resta un'area di progetto e policy che verrà documentata prima del pilota."],
      ["Consenso prima dell'analitica", "L'analitica web si carica solo dopo il tuo consenso. Puoi revocare quella scelta in qualsiasi momento dal link nel piè di pagina."],
      ["Trasporto cifrato", "Il sito usa attualmente HTTPS e header di sicurezza. Cifratura del dispositivo e ciclo di vita delle chiavi sono obiettivi di progetto finché il protocollo implementato non viene revisionato e validato."],
      ["Nessun segreto arriva al browser", "Chiavi private e token di servizio non compaiono mai nel codice che arriva al browser. Restano in una configurazione protetta lato server."],
      ["Segnalazione vulnerabilità", "Se trovi un problema di sicurezza nel sito o nei materiali pre-lancio, scrivi a info@sismosmart.com. Siamo grati a chi divulga in modo responsabile."],
      ["Piano di sicurezza del dispositivo", "Firmware firmato, storage cifrato, chiavi per dispositivo e aggiornamenti con rollback sono obiettivi di sicurezza, non capacità distribuite. Saranno pubblicati come correnti solo dopo evidenza di implementazione e revisione."],
    ],
  },
});
