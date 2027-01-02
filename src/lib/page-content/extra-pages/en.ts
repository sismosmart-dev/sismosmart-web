import { makeExtraPages } from "@/lib/page-content/extra-pages/shared";

export const enExtraPages = makeExtraPages({
  technology: {
    eyebrow: "Technology",
    metaTitle: "MEMS Sensors for Building Motion | SismoSmart",
    metaDescription:
      "Pre-launch technical overview of MEMS sensing, event buffering, and building-motion analysis; detection and performance will be validated in pilots.",
    title: "How MEMS sensors measure building motion",
    description:
      "SismoSmart is a pre-launch measurement system. This page describes the current design targets for sensing, event recording and reporting, and separates those targets from capabilities that still need pilot evidence.",
    sections: [
      ["MEMS accelerometer", "The current design targets an ADXL355-class MEMS sensor, 250 Hz three-axis sampling and a documented noise objective. Final sensor selection and performance claims require a frozen bill of materials and bench evidence."],
      ["STA/LTA detection", "STA/LTA compares signal levels over shorter and longer time windows to flag possible motion events. We're evaluating this approach for SismoSmart. Window lengths, thresholds and rates of false or missed detections need pilot evidence before they can be treated as final."],
      ["Siren", "We're targeting an on-device siren that sounds within 1 second of shaking passing the threshold, without needing the internet or a phone. The loudness target is at least 85 dB(A) at 3 meters. The siren sounds after shaking has started; it is not an earthquake early warning. Delay, loudness and false-alarm rate have not been measured yet."],
      ["Continuous on-device recording", "We're targeting at least 120 days of uninterrupted recording at 250 samples per second on a 32 GB card inside the device. Once the card is full, the oldest continuous data will be deleted, while event records stay in a separate protected area. If the connection drops, events will queue and upload when it returns. Capacity, power-loss and upload tests have not been done yet."],
      ["Cloud confirmation", "Matching events across devices is still a goal. The trigger window, confirmation rule and any reduction in false alarms must be established with labelled pilot data before they are presented as validated behavior."],
      ["Structural health tracking", "Changes in measured vibration characteristics may provide engineers with additional evidence over time. The method is still under validation and cannot diagnose damage or determine whether a building is safe."],
      ["Engineer-facing report", "The planned report may summarize measured motion using standard engineering quantities. The exact fields, uncertainty bounds and interpretation workflow will be settled through pilot validation and qualified review."],
      ["Connectivity", "The current design targets both Ethernet and Wi-Fi: the device will use Ethernet when a cable is plugged in and Wi-Fi when it isn't. First setup will be done from a phone over Bluetooth. Cellular or LoRa connectivity belongs to the roadmap and is not presented as a deployed capability."],
      ["Power", "The current hardware design targets USB-C power and a battery that keeps the device running for 24 hours during a power cut. Actual run time and event-upload behavior during a cut require bench and pilot validation."],
      ["Certification", "Certification is planned, not completed. CE/RED, BTK, RoHS, WEEE, FCC or other approvals will only be claimed after documentary evidence exists for the relevant model and market."],
    ],
  },
  pilotProgram: {
    eyebrow: "Pilot program",
    metaTitle: "Pilot program application",
    metaDescription:
      "Pilot applications for apartments, campuses, factories and research buildings. Scope, device count, duration and commercial terms are agreed case by case.",
    title: "We want to see the device in your building first.",
    description:
      "The product isn't on broad sale yet. What we want at this stage is a small number of serious sites and people who'll tell us what doesn't work. If you fit one of the four groups below, the form at the bottom is the way in.",
    sections: [
      ["Apartments", "A pilot could start at one measurement point and consider additional floors if the building and measurement goal call for them. Placement and installation would be planned with the building management."],
      ["Campuses and factories", "We want to test how fixed measurements work across several buildings. A shared dashboard, networking and the number of devices per building would be evaluated during the pilot."],
      ["Municipal pilots", "We want to explore what neighborhood-scale building-motion measurements could reveal. Any collection, location precision, access and sharing arrangements must be agreed before field work begins."],
      ["Research partners", "University earthquake engineering departments. Raw data could be opened to academic analysis in return for feedback and the option of a co-authored paper, but only under a confidentiality and data-sharing agreement. That flow does not exist yet."],
      ["What we offer", "Pilot scope is agreed case by case. Device count, duration, ownership, support and any commercial terms are confirmed in the pilot agreement rather than promised on this public page."],
      ["What we ask in return", "We would ask you to coordinate access and installation with the building management or staff. Feedback sessions could help improve the pilot. Any case study or data sharing would require a separate agreement."],
      ["From application to install", "Applications are reviewed with the building, access, network, privacy and safety constraints in mind. Timing, agreement length, shipment and installation steps depend on the selected pilot and are confirmed directly."],
    ],
  },
  investors: {
    eyebrow: "Investors",
    metaTitle: "Investors: SismoSmart seed brief",
    metaDescription:
      "A qualitative pre-launch investor overview. Current financing, pricing, roadmap and commercial assumptions are shared directly because they can change.",
    title: "Building-motion data is often missing after an earthquake.",
    description:
      "After a major earthquake, building inspections can take time. Residents and operators need reliable information while qualified engineers assess structures. SismoSmart is exploring whether records from fixed building sensors can support those assessments and help prioritize inspections.",
    sections: [
      ["Problem", "Large earthquakes can create inspection backlogs. SismoSmart is exploring whether fixed building-motion data can give qualified engineers additional evidence for prioritization; it does not replace inspection or determine safety."],
      ["Why now", "Modern MEMS sensors and connected embedded hardware make lower-cost fixed monitoring more practical than before. Component economics and final hardware performance remain engineering and commercial assumptions until the design is frozen."],
      ["Market", "The initial commercial focus is Türkiye, with later expansion depending on validated demand, certification, manufacturing and local partners. This public page does not publish an unaudited market-size figure as a current fact."],
      ["Product", "Hardware variants, pricing, subscriptions and unit economics remain planning assumptions. Current commercial terms and the latest financial model are shared directly with qualified investors rather than frozen into public copy."],
      ["Team", "The project combines product/software work with civil and earthquake-engineering input. Team composition and advisory relationships can change; current diligence material is shared directly in investor conversations."],
      ["Competition", "The relevant landscape includes official alert systems, phone-based alerts, professional instrumentation and other monitoring products. SismoSmart's hypothesis is fixed building measurement and post-event evidence; differentiation still requires market and pilot validation."],
      ["Roadmap", "The active sequence is pilot validation, hardware and software refinement, evidence review, certification/manufacturing readiness and launch only when those gates are met. No quarter on this page is a delivery commitment."],
      ["Seed round", "Financing amount, runway, allocation and grant or credit assumptions are dated planning inputs. Current fundraising terms are available directly and should not be inferred from an older public figure."],
      ["What we're looking for", "Angels and seed funds who have seen a hardware startup before. Partners with access to Turkish regulation, manufacturing and insurance networks are worth more to us than fast money. We share the detailed technical document and the financial model under a confidentiality agreement."],
    ],
  },
  faq: {
    eyebrow: "FAQ",
    metaTitle: "Frequently asked questions",
    metaDescription:
      "Direct answers about earthquake warning, building safety, data, privacy, installation and launch timing.",
    title: "Frequently asked questions",
    description:
      "Earthquake products are easy to oversell. We try to keep the device's limits visible. If your question isn't answered here, write to info@sismosmart.com.",
    sections: [
      ["Will this device warn me before an earthquake?", "No. SismoSmart is not an earthquake early-warning service and does not promise advance warning. We're designing the siren to sound only after shaking has reached the device and passed a threshold. Official alerts remain the source for emergency warnings."],
      ["Can a single device tell me my building is safe?", "It can't. An engineer decides whether a building is safe. The device leaves that engineer solid data to work from."],
      ["What data do you collect?", "On the current website, we process information you submit in contact and pilot forms, newsletter email addresses and cookie preferences and, only if you accept, analytics data. The privacy policy lists the tools and providers. Planned pilot device data may include motion, environmental readings and device status. The exact scope and retention terms will be explained before device data is collected."],
      ["Is my exact location exposed?", "We do not currently collect device-location data through this website. Any future pilot location data, its precision and sharing rules will be explained before collection."],
      ["Can researchers access my data?", "Only once the data is anonymized and only under a separate agreement with you. That flow doesn't exist yet; it's on the roadmap."],
      ["How is this different from Google's earthquake alerts?", "Google's Android Earthquake Alerts uses accelerometer data from many phones to help detect earthquakes and send alerts. SismoSmart instead aims to record motion at a fixed point in a particular building. The two approaches serve different purposes."],
      ["What happens when the internet goes down?", "We're designing the device so that neither the siren nor recording needs the internet. During an outage, recording should continue on the card in the device, and missed events should upload once the connection returns. This behavior will be confirmed in pilots."],
      ["What happens during a power cut?", "The target is for the device to run for 24 hours on its battery and keep recording. That run time has not been measured yet; bench and pilot tests will confirm it. If the internet is down too, recordings can't be sent until the connection returns."],
      ["How hard is installation?", "We're aiming for straightforward installation. Mounting, power, connection and pairing instructions will be finalized after pilot testing."],
      ["How many devices should one building have?", "There is no validated universal device count. Pilot placement depends on the building, measurement objective and engineering review; multi-device layouts are evaluated case by case."],
      ["What do PGA, PGV and MMI mean?", "PGA, PGV and Modified Mercalli intensity are standard earthquake-engineering concepts. A future SismoSmart report may use measured or derived quantities only after the calculation method and uncertainty are validated."],
      ["What does natural frequency tell you?", "A building has measurable vibration characteristics, including natural frequencies. Changes may provide engineers with additional evidence, but they are not a diagnosis and do not by themselves establish damage or safety."],
      ["Which way should the device face?", "Sensor orientation matters when interpreting the measured axes. Final mounting directions and placement instructions will be set after the pilot hardware and measurement method are validated."],
      ["Does the device record sound?", "SismoSmart is being designed to measure building motion with an accelerometer, not to record speech or ambient sound. Final hardware components will be confirmed during pilot validation."],
      ["Does my data leave Türkiye?", "Pilot data residency is not final. Before device data is collected, each pilot agreement will identify processing locations, transfers, retention and the applicable legal basis."],
      ["When does it go on sale?", "There is no firm public sale date. SismoSmart remains pre-launch; pilot evidence, hardware readiness, certification and manufacturing will determine the schedule."],
    ],
  },
  security: {
    eyebrow: "Security",
    metaTitle: "Security",
    metaDescription:
      "How we handle website security, consent, device data, encrypted transport and privacy during the pilot phase.",
    title: "The data you never collect is the data you can't leak.",
    description:
      "That's our basic rule. The only thing live right now is the website, but we're building the device side on the same rule.",
    sections: [
      ["Minimal data by default", "The live website currently collects only the data described in the Privacy page. Future device telemetry is still a product and policy design area and will be documented before pilot collection begins."],
      ["Consent before analytics", "Web analytics load only after you consent. You can reset that choice at any time from the link in the footer."],
      ["Encrypted transport", "The website currently uses HTTPS and security headers. Device encryption and key lifecycle stay targets until the implemented protocol is reviewed and validated."],
      ["No secrets reach the browser", "Private keys and service tokens never appear in code that ships to the browser. They stay in protected server-side configuration."],
      ["Vulnerability reporting", "If you find a security issue on the site or in pre-launch materials, write to info@sismosmart.com. We're grateful to researchers who disclose responsibly."],
      ["Device security plan", "Signed firmware, encrypted storage, per-device keys and rollback-capable update design are security targets, not deployed claims. They will be published as current capabilities only after implementation and review evidence exists."],
    ],
  },
});
